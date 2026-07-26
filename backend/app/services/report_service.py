import os
import uuid
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image as RLImage, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

from app.core.config import settings
from app.models.detection import Detection
from app.utils.logger import logger


class ReportService:
    @staticmethod
    def generate_pdf_report(detection: Detection, user_email: str = "System User", remarks: str = "") -> str:
        """
        Generate a professional PDF report using ReportLab for an anomaly detection result.
        Saves PDF in reports/ folder and returns relative path.
        """
        report_dir = settings.abs_report_dir
        pdf_filename = f"report_detection_{detection.id}_{uuid.uuid4().hex[:8]}.pdf"
        pdf_full_path = os.path.join(report_dir, pdf_filename)

        doc = SimpleDocTemplate(
            pdf_full_path,
            pagesize=letter,
            rightMargin=36,
            leftMargin=36,
            topMargin=36,
            bottomMargin=36
        )

        styles = getSampleStyleSheet()
        
        # Custom Paragraph Styles
        title_style = ParagraphStyle(
            'ReportTitle',
            parent=styles['Heading1'],
            fontSize=22,
            leading=26,
            textColor=colors.HexColor('#0F172A'),
            fontName='Helvetica-Bold'
        )
        
        subtitle_style = ParagraphStyle(
            'ReportSubtitle',
            parent=styles['Normal'],
            fontSize=11,
            leading=14,
            textColor=colors.HexColor('#64748B'),
            fontName='Helvetica'
        )

        section_heading = ParagraphStyle(
            'SectionHeading',
            parent=styles['Heading2'],
            fontSize=14,
            leading=18,
            textColor=colors.HexColor('#1E293B'),
            fontName='Helvetica-Bold',
            spaceAfter=6
        )

        cell_title = ParagraphStyle(
            'CellTitle',
            parent=styles['Normal'],
            fontSize=9,
            leading=11,
            textColor=colors.HexColor('#475569'),
            fontName='Helvetica-Bold'
        )

        cell_value = ParagraphStyle(
            'CellValue',
            parent=styles['Normal'],
            fontSize=9,
            leading=11,
            textColor=colors.HexColor('#0F172A'),
            fontName='Helvetica'
        )

        status_normal = ParagraphStyle(
            'StatusNormal',
            parent=styles['Normal'],
            fontSize=12,
            leading=14,
            textColor=colors.HexColor('#16A34A'),
            fontName='Helvetica-Bold'
        )

        status_anomalous = ParagraphStyle(
            'StatusAnomalous',
            parent=styles['Normal'],
            fontSize=12,
            leading=14,
            textColor=colors.HexColor('#DC2626'),
            fontName='Helvetica-Bold'
        )

        elements = []

        # Header Title
        elements.append(Paragraph(f"<b>{settings.PROJECT_NAME}</b>", title_style))
        elements.append(Paragraph("Inspection Analysis & Visual Anomaly Report", subtitle_style))
        elements.append(Spacer(1, 10))
        elements.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor('#3B82F6'), spaceAfter=15))

        # Metadata Table
        created_str = detection.created_at.strftime("%Y-%m-%d %H:%M:%S UTC") if detection.created_at else datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
        status_para = Paragraph("NORMAL", status_normal) if detection.prediction == "Normal" else Paragraph("ANOMALOUS", status_anomalous)

        meta_data = [
            [
                Paragraph("<b>Detection ID:</b>", cell_title), Paragraph(str(detection.id), cell_value),
                Paragraph("<b>Report Date:</b>", cell_title), Paragraph(created_str, cell_value)
            ],
            [
                Paragraph("<b>Dataset:</b>", cell_title), Paragraph(detection.dataset_name or "General Text Vision", cell_value),
                Paragraph("<b>Category:</b>", cell_title), Paragraph(detection.category or "Document Anomaly", cell_value)
            ],
            [
                Paragraph("<b>Threshold:</b>", cell_title), Paragraph(str(detection.threshold or 0.75), cell_value),
                Paragraph("<b>Inference Time:</b>", cell_title), Paragraph(f"{detection.inference_time:.4f} seconds", cell_value)
            ],
            [
                Paragraph("<b>Anomaly Score:</b>", cell_title), Paragraph(f"{detection.anomaly_score:.4f}", cell_value),
                Paragraph("<b>Confidence:</b>", cell_title), Paragraph(f"{detection.confidence * 100:.2f}%", cell_value)
            ],
            [
                Paragraph("<b>Prediction:</b>", cell_title), status_para,
                Paragraph("<b>Operator:</b>", cell_title), Paragraph(user_email, cell_value)
            ]
        ]

        meta_table = Table(meta_data, colWidths=[100, 160, 100, 160])
        meta_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#F8FAFC')),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('PADDING', (0, 0), (-1, -1), 6),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E2E8F0')),
            ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#CBD5E1')),
        ]))

        elements.append(meta_table)
        elements.append(Spacer(1, 15))

        # Visual Analytics Images Grid
        elements.append(Paragraph("Visual Analytics", section_heading))
        elements.append(Spacer(1, 5))

        def get_rl_image(rel_path: str) -> Paragraph:
            if not rel_path:
                return Paragraph("No Image", cell_value)
            abs_path = os.path.join(settings.BASE_DIR, rel_path)
            if os.path.exists(abs_path):
                try:
                    return RLImage(abs_path, width=240, height=180)
                except Exception:
                    return Paragraph("Error loading image", cell_value)
            return Paragraph("Image File Missing", cell_value)

        orig_img_flow = get_rl_image(detection.original_image_path)
        heatmap_img_flow = get_rl_image(detection.heatmap_path)
        mask_img_flow = get_rl_image(detection.mask_path)
        overlay_img_flow = get_rl_image(detection.overlay_path)

        images_grid_data = [
            [Paragraph("<b>Original Image</b>", cell_title), Paragraph("<b>Anomaly Heatmap</b>", cell_title)],
            [orig_img_flow, heatmap_img_flow],
            [Paragraph("<b>Segmentation Mask</b>", cell_title), Paragraph("<b>Visual Overlay</b>", cell_title)],
            [mask_img_flow, overlay_img_flow]
        ]

        img_table = Table(images_grid_data, colWidths=[260, 260])
        img_table.setStyle(TableStyle([
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('BACKGROUND', (0, 0), (1, 0), colors.HexColor('#F1F5F9')),
            ('BACKGROUND', (0, 2), (1, 2), colors.HexColor('#F1F5F9')),
            ('PADDING', (0, 0), (-1, -1), 4),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#CBD5E1')),
        ]))

        elements.append(img_table)
        elements.append(Spacer(1, 15))

        # Remarks Section
        elements.append(Paragraph("Remarks & Inspection Notes", section_heading))
        remarks_text = remarks if remarks else (detection.reports[0].remarks if detection.reports and detection.reports[0].remarks else "No additional remarks specified.")
        
        remarks_table = Table([[Paragraph(remarks_text, cell_value)]], colWidths=[520])
        remarks_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#FFFBEB')),
            ('PADDING', (0, 0), (-1, -1), 10),
            ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#FCD34D')),
        ]))
        elements.append(remarks_table)

        # Build Document
        doc.build(elements)
        logger.info(f"Generated PDF report: {pdf_full_path}")

        rel_pdf_path = os.path.join(settings.REPORT_DIR, pdf_filename).replace("\\", "/")
        return rel_pdf_path
