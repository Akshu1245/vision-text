import React, { useState, useContext, useEffect } from 'react';
import { DetectionContext } from '../../context/DetectionContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import SectionTitle from '../../components/common/SectionTitle';
import Badge from '../../components/common/Badge';
import PDFButton from '../../components/common/PDFButton';
import ImageViewer from '../../components/common/ImageViewer';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
    AreaChart, Area, Tooltip as ChartTooltip
} from 'recharts';
import {
    FileText, Search, Printer, Trash2, ArrowLeft, Info, AlertTriangle,
    CheckCircle, ArrowDown, User, Calendar, Cpu, Activity
} from 'lucide-react';

const Reports = () => {
    const { history, deleteReport } = useContext(DetectionContext);

    // Selected single report ID for checking inspection details
    const [selectedReportId, setSelectedReportId] = useState(() => {
        return sessionStorage.getItem('active_report_id') || null;
    });

    const [selectedReport, setSelectedReport] = useState(null);

    // Search & Filter state
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDataset, setSelectedDataset] = useState('all');
    const [selectedCategory, setSelectedCategory] = useState('all');

    useEffect(() => {
        if (selectedReportId) {
            const rep = history.find(r => r.id === selectedReportId);
            setSelectedReport(rep || null);
        } else {
            setSelectedReport(null);
        }
    }, [selectedReportId, history]);

    // Clean active report on back action
    const handleBackToList = () => {
        setSelectedReportId(null);
        sessionStorage.removeItem('active_report_id');
    };

    // Delete handler
    const handleDeleteReport = (id, e) => {
        if (e) e.stopPropagation();
        if (confirm("Are you sure you want to delete this inspection report?")) {
            deleteReport(id);
            if (selectedReportId === id) {
                handleBackToList();
            }
        }
    };

    // Filter report list
    const filteredReports = history.filter(rep => {
        const matchesSearch = rep.imageName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            rep.prediction.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDataset = selectedDataset === 'all' || rep.datasetId === selectedDataset;
        const matchesCategory = selectedCategory === 'all' || rep.category === selectedCategory;
        return matchesSearch && matchesDataset && matchesCategory;
    });

    // Unique datasets and categories for filtering
    const datasetOptions = Array.from(new Set(history.map(r => r.datasetId))).map(id => {
        const r = history.find(item => item.datasetId === id);
        return { value: id, label: r?.datasetName || id };
    });

    const categoryOptions = Array.from(new Set(history.map(r => r.category))).map(cat => ({
        value: cat,
        label: cat.toUpperCase()
    }));

    // Recharts: Mock Score Distribution Chart for selected report (Bell curve center around score)
    const getScoreDistributionData = (score) => {
        // Generate data representation of confidence distribution around the score
        const points = [];
        for (let i = 0; i <= 10; i++) {
            const x = i / 10;
            // Normal bell curve formula centered around score
            const y = Math.exp(-Math.pow(x - score, 2) / 0.08) * 100;
            points.push({
                threshold: x.toFixed(1),
                probability: Math.round(y)
            });
        }
        return points;
    };

    // Trigger browser print dialog (PDF simulation)
    const handlePrintReport = () => {
        window.print();
    };

    // --- RENDERING DETAIL VIEW ---
    if (selectedReport) {
        const isAnomaly = selectedReport.category !== 'normal';
        const distributionData = getScoreDistributionData(selectedReport.anomalyScore);

        return (
            <div className="space-y-6 font-sans print-view">
                {/* Printable styles injected locally */}
                <style dangerouslySetInnerHTML={{
                    __html: `
          @media print {
            body { font-size: 12px; color: #000; background: #fff !important; }
            .noprint { display: none !important; }
            nav, header, footer, aside, .sidebar-wrapper, .h-screen { display: none !important; }
            main { padding: 0 !important; margin: 0 !important; width: 100% !important; overflow: visible !important; }
            .print-view { padding: 0 !important; font-family: 'Inter', sans-serif; }
            .card-wrapper { border: 1px solid #ddd !important; box-shadow: none !important; border-radius: 12px !important; margin-bottom: 20px !important; page-break-inside: avoid; }
            .grid-cols-4 { display: flex !important; flex-wrap: wrap !important; gap: 10px !important; }
            .grid-cols-4 > div { flex: 1 !important; min-width: 20% !important; border: 1px solid #eee; padding: 10px; border-radius: 8px; }
            .img-grid { display: flex !important; gap: 15px !important; }
            .img-grid > div { flex: 1 !important; border: 1px solid #ddd; padding: 8px; border-radius: 8px; }
            .chart-box { height: 200px !important; }
          }
        `}} />

                {/* Back Link Row */}
                <div className="flex items-center justify-between noprint">
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={handleBackToList}
                        icon={ArrowLeft}
                    >
                        Back to Reports
                    </Button>

                    <div className="flex items-center gap-3">
                        <PDFButton onClick={handlePrintReport} />
                        <Button
                            variant="danger"
                            size="sm"
                            onClick={(e) => handleDeleteReport(selectedReport.id, e)}
                            icon={Trash2}
                        >
                            Delete Report
                        </Button>
                    </div>
                </div>

                {/* PRINT HEADER CONTAINER */}
                <div className="hidden print:flex items-center justify-between border-b pb-4 mb-4">
                    <div>
                        <h1 className="text-2xl font-extrabold text-slate-800">Vision Text AI</h1>
                        <p className="text-xs text-slate-550">Industrial Anomaly Detection Suite - Inspection Report</p>
                    </div>
                    <div className="text-right text-xs text-slate-500">
                        <p><strong>Report ID:</strong> {selectedReport.id}</p>
                        <p><strong>Date:</strong> {selectedReport.timestamp}</p>
                    </div>
                </div>

                {/* Section title for screen */}
                <div className="noprint">
                    <SectionTitle
                        title={`Report: ${selectedReport.imageName}`}
                        subtitle={`Inspection run for dataset ${selectedReport.datasetName}`}
                    />
                </div>

                {/* Report Overview summary row */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 card-wrapper">
                    <Card padding={true} className="dark:bg-slate-900 border border-slate-100">
                        <div className="flex items-center gap-3">
                            <span className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-500"><User size={18} /></span>
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold block">OPERATOR</span>
                                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{selectedReport.operator}</span>
                            </div>
                        </div>
                    </Card>

                    <Card padding={true} className="dark:bg-slate-900 border border-slate-100">
                        <div className="flex items-center gap-3">
                            <span className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-500"><Calendar size={18} /></span>
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold block">DATETIME</span>
                                <span className="text-xs font-semibold text-slate-700 dark:text-slate-205">{selectedReport.timestamp}</span>
                            </div>
                        </div>
                    </Card>

                    <Card padding={true} className="dark:bg-slate-900 border border-slate-100">
                        <div className="flex items-center gap-3">
                            <span className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-500"><Cpu size={18} /></span>
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold block">INFERENCE RES</span>
                                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{selectedReport.inferenceTime} ms</span>
                            </div>
                        </div>
                    </Card>

                    <Card padding={true} className="dark:bg-slate-900 border border-slate-100">
                        <div className="flex items-center gap-3">
                            <span className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-500"><Activity size={18} /></span>
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold block">INS REGION</span>
                                <span className="text-xs font-semibold text-slate-750 dark:text-slate-200 truncate block w-28 uppercase">{selectedReport.category.replace('_', ' ')}</span>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Multi-modal Image displays grid */}
                <h4 className="text-sm font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase mb-1">Visual Inspection Channels</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 img-grid card-wrapper">
                    <Card title="Original" subtitle="Raw Feed" padding={false}>
                        <div className="aspect-[4/3] bg-slate-950 flex items-center justify-center overflow-hidden rounded-b-2xl">
                            <img src={selectedReport.originalImage} className="max-w-full max-h-full object-contain" alt="Original raw" crossOrigin="anonymous" />
                        </div>
                    </Card>

                    <Card title="Heatmap" subtitle="Layer prediction density" padding={false}>
                        <div className="aspect-[4/3] bg-slate-950 flex items-center justify-center overflow-hidden rounded-b-2xl relative">
                            <img src={selectedReport.heatmapImage} className="max-w-full max-h-full object-contain" alt="Heatmap" crossOrigin="anonymous" />
                            {isAnomaly && <div className="absolute top-1/3 left-1/3 w-1/4 h-1/4 rounded-full bg-rose-500/40 blur-xl pointer-events-none" />}
                        </div>
                    </Card>

                    <Card title="Mask" subtitle="Binary Boundaries" padding={false}>
                        <div className="aspect-[4/3] bg-slate-950 flex items-center justify-center overflow-hidden rounded-b-2xl relative">
                            <img src={selectedReport.maskImage} className="max-w-full max-h-full object-contain filter invert opacity-80" alt="Segmented mask" crossOrigin="anonymous" />
                            {isAnomaly && <div className="absolute top-1/3 left-1/3 w-1/4 h-1/4 border-4 border-white/60 blur-xs rounded-2xl pointer-events-none" />}
                        </div>
                    </Card>

                    <Card title="Overlay" subtitle="Blended heatmap" padding={false}>
                        <div className="aspect-[4/3]. bg-slate-950 flex items-center justify-center overflow-hidden rounded-b-2xl relative max-h-[220px]">
                            <img src={selectedReport.originalImage} className="max-w-full max-h-full object-contain" alt="Overlay base" crossOrigin="anonymous" />
                            <img src={selectedReport.heatmapImage} className="absolute inset-0 w-full h-full object-contain mix-blend-multiply opacity-65" alt="Overlay layer" crossOrigin="anonymous" />
                            {isAnomaly && <div className="absolute top-1/3 left-1/3 w-1/4 h-1/4 rounded-full bg-rose-500/25 blur-xl pointer-events-none" />}
                        </div>
                    </Card>
                </div>

                {/* Statistical distributions and interpretations */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 card-wrapper">
                    {/* Anomaly score gauge & distribution */}
                    <Card title="Model Anomaly Calibration" subtitle="Current threshold alignment versus severity logs">
                        <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-6">
                            {/* Circular Gauge */}
                            <div className="flex flex-col items-center justify-center">
                                <div className="relative w-36 h-36 flex items-center justify-center">
                                    <svg className="w-full h-full transform -rotate-90">
                                        <circle cx="72" cy="72" r="56" className="stroke-slate-100 dark:stroke-slate-800" strokeWidth="8" fill="transparent" />
                                        <circle
                                            cx="72"
                                            cy="72"
                                            r="56"
                                            className={isAnomaly ? 'stroke-rose-550' : 'stroke-emerald-500'}
                                            strokeWidth="10"
                                            fill="transparent"
                                            strokeDasharray={`${2 * Math.PI * 56}`}
                                            strokeDashoffset={`${2 * Math.PI * 56 * (1 - selectedReport.anomalyScore)}`}
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                    <div className="absolute flex flex-col items-center justify-center">
                                        <span className="font-mono text-2xl font-black">{selectedReport.anomalyScore.toFixed(3)}</span>
                                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Score</span>
                                    </div>
                                </div>

                                <div className="text-center mt-3 leading-relaxed">
                                    <Badge variant={isAnomaly ? 'danger' : 'success'} className="px-3.5 py-1 text-xs">
                                        {isAnomaly ? 'ANOMALY DETECTED' : 'NORMAL / COMPLIANT'}
                                    </Badge>
                                    <span className="block text-[10px] text-slate-400 font-semibold mt-1.5">Calibration limit: {selectedReport.threshold}</span>
                                </div>
                            </div>

                            {/* Confidence distribution chart */}
                            <div className="h-44 chart-box relative">
                                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-400 block mb-2 uppercase">Probability Distribution</span>
                                <ResponsiveContainer width="100%" height="90%">
                                    <AreaChart data={distributionData} margin={{ left: -30, right: 0, top: 0, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                        <XAxis dataKey="threshold" stroke="#94A3B8" fontSize={9} />
                                        <YAxis stroke="#94A3B8" fontSize={9} />
                                        <ChartTooltip contentStyle={{ fontSize: '10px' }} />
                                        <Area type="monotone" dataKey="probability" stroke={isAnomaly ? '#F43F5E' : '#10B981'} fill={isAnomaly ? '#FFE4E6' : '#D1FAE5'} fillOpacity={0.4} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </Card>

                    {/* Model Interpretation details card */}
                    <Card title="Structural Diagnostics Interpretation" subtitle="Feature boundaries interpretation details">
                        <div className="space-y-4">
                            <div className={`p-4 rounded-2xl flex gap-3 text-xs border leading-relaxed ${isAnomaly
                                    ? 'bg-rose-50/50 dark:bg-rose-950/10 border-rose-100 dark:border-rose-900/20 text-rose-700 dark:text-rose-350'
                                    : 'bg-emerald-50/50 dark:bg-emerald-950/10 border-emerald-100 dark:border-emerald-900/20 text-emerald-705 dark:text-emerald-350'
                                }`}>
                                {isAnomaly ? <AlertTriangle size={18} className="shrink-0 text-rose-500 animate-pulse" /> : <CheckCircle size={18} className="shrink-0 text-emerald-500" />}
                                <div>
                                    <h5 className="font-bold mb-1">Compliance Severity Interpretation:</h5>
                                    <p>{selectedReport.notes}</p>
                                </div>
                            </div>

                            <div className="space-y-3 leading-relaxed text-xs">
                                <h5 className="font-bold text-slate-500 dark:text-slate-350 select-none pb-1 border-b border-slate-100 dark:border-slate-800">Inspection Data Logs</h5>
                                <div className="grid grid-cols-2 gap-3 text-[11px] font-medium text-slate-650 dark:text-slate-400">
                                    <p><strong>Inspected Category:</strong> <span className="uppercase">{selectedReport.category.replace('_', ' ')}</span></p>
                                    <p><strong>Camera Frame Source:</strong> {selectedReport.imageName}</p>
                                    <p><strong>Device ID (ML node):</strong> VTX-EDGE-40A</p>
                                    <p><strong>Model Engine:</strong> PyTorch Vision-Transformer (ViT)</p>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Signatures for PDF print page */}
                <div className="hidden print:grid grid-cols-2 gap-10 mt-16 pt-8 border-t border-slate-200">
                    <div>
                        <div className="w-48 border-b border-black h-12" />
                        <p className="text-[10px] text-slate-500 mt-2 font-bold">OPERATOR SIGNATURE</p>
                        <p className="text-xs text-slate-700">{selectedReport.operator}</p>
                    </div>
                    <div className="text-right">
                        <div className="w-48 ml-auto border-b border-black h-12" />
                        <p className="text-[10px] text-slate-500 mt-2 font-bold">QUALITY ASSURANCE SIGNATURE</p>
                        <p className="text-xs text-slate-750">Lead Auditor S.</p>
                    </div>
                </div>
            </div>
        );
    }

    // --- RENDERING REPORTS LIST VIEW ---
    return (
        <div className="space-y-6 font-sans">
            <SectionTitle
                title="Compliance Reports"
                subtitle="Manage, filter and review historical anomaly inspection certificates."
            />

            {/* SEARCH AND FILTERS */}
            <Card>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                    {/* Search bar */}
                    <div className="relative md:col-span-2">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><Search size={18} /></span>
                        <input
                            type="text"
                            placeholder="Search reports by image name or prediction..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#08152e] text-slate-850 dark:text-slate-100 placeholder-slate-400 focus:outline-none"
                        />
                    </div>

                    {/* Dataset select */}
                    <div>
                        <select
                            value={selectedDataset}
                            onChange={(e) => setSelectedDataset(e.target.value)}
                            className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-202 dark:border-slate-800 bg-white dark:bg-[#08152e] text-slate-800 dark:text-slate-100 focus:outline-none"
                        >
                            <option value="all">All Datasets</option>
                            {datasetOptions.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                    </div>

                    {/* Category select */}
                    <div>
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#08152e] text-slate-800 dark:text-slate-100 focus:outline-none capitalize"
                        >
                            <option value="all">All Categories</option>
                            {categoryOptions.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label.replace('_', ' ')}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </Card>

            {/* REPORTS LIST GRID */}
            {filteredReports.length === 0 ? (
                <Card className="py-16 text-center text-slate-405 font-medium">
                    No compliance reports match active filters.
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredReports.map((rep) => {
                        const isAnomaly = rep.category !== 'normal';
                        return (
                            <Card
                                key={rep.id}
                                className="hover:border-primary-300 dark:hover:border-slate-700/80 cursor-pointer overflow-hidden flex flex-col justify-between"
                                padding={false}
                            >
                                {/* Visual Preview */}
                                <div
                                    className="aspect-video w-full bg-slate-950 flex items-center justify-center overflow-hidden border-b border-slate-100 dark:border-slate-800 relative group"
                                    onClick={() => setSelectedReportId(rep.id)}
                                >
                                    <img src={rep.originalImage} className="max-w-full max-h-full object-contain" alt="Original Thumb" crossOrigin="anonymous" />

                                    {/* Heatmap blend toggle preview on hover */}
                                    <img
                                        src={rep.heatmapImage}
                                        className="absolute inset-0 w-full h-full object-contain mix-blend-multiply opacity-0 group-hover:opacity-60 transition-opacity"
                                        alt="Heatmap blend"
                                        crossOrigin="anonymous"
                                    />
                                    {isAnomaly && <div className="absolute top-1/4 left-1/3 w-1/3 h-1/3 rounded-full bg-rose-500/20 blur-lg group-hover:bg-rose-505/30 transition-colors" />}

                                    {/* Score badge at corner */}
                                    <div className="absolute top-3 right-3 font-mono font-bold text-xs bg-slate-900/80 backdrop-blur-xs text-white py-1 px-2.5 rounded-lg border border-slate-800">
                                        S: {rep.anomalyScore.toFixed(2)}
                                    </div>
                                </div>

                                {/* Details Footer */}
                                <div className="p-5 flex-1 flex flex-col justify-between" onClick={() => setSelectedReportId(rep.id)}>
                                    <div>
                                        <div className="flex items-center justify-between gap-2.5">
                                            <span className="text-[10px] text-slate-400 font-bold block truncate max-w-28 uppercase select-none">{rep.datasetName.split(' ')[0]}</span>
                                            {isAnomaly ? (
                                                <Badge variant="danger">{rep.category.toUpperCase()}</Badge>
                                            ) : (
                                                <Badge variant="success">NORMAL</Badge>
                                            )}
                                        </div>

                                        <h4 className="font-bold text-sm text-slate-700 dark:text-slate-200 mt-2 truncate select-all">{rep.imageName}</h4>
                                        <p className="text-[11px] text-slate-400 leading-normal font-semibold mt-1 truncate">{rep.notes}</p>
                                    </div>

                                    {/* Print & Delete buttons */}
                                    <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 mt-4.5 pt-3.5">
                                        <span className="font-mono text-[9px] text-slate-400">{rep.timestamp.split(' ')[0]}</span>

                                        <div className="flex items-center gap-1">
                                            <Button
                                                variant="secondary"
                                                size="sm"
                                                className="py-1 px-2 text-[10px]"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setSelectedReportId(rep.id);
                                                }}
                                            >
                                                Details
                                            </Button>
                                            <Button
                                                variant="secondary"
                                                size="sm"
                                                className="py-1.5 px-2 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 border-transparent hover:border-rose-100 dark:hover:border-rose-900/30"
                                                onClick={(e) => handleDeleteReport(rep.id, e)}
                                                icon={Trash2}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Reports;
