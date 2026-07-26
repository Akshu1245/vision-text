"""Inference service for the explicitly labelled demo and trained MVTec pipelines."""

from __future__ import annotations

import os
import threading
import time
import uuid
from contextlib import contextmanager
from pathlib import Path
from typing import Any

import cv2
import numpy as np

from app.core.config import settings
from app.utils.logger import logger


class PredictionService:
    """Runs the trained PatchCore checkpoint for a selected MVTec category."""

    _models: dict[str, Any] = {}
    _engine: Any | None = None
    _model_lock = threading.Lock()

    @staticmethod
    def _resolve_image_path(image_path: str) -> str:
        full_path = (
            image_path
            if os.path.isabs(image_path)
            else os.path.join(settings.BASE_DIR, image_path)
        )
        if not os.path.isfile(full_path):
            raise ValueError("Image for prediction was not found.")
        return full_path

    @staticmethod
    def _write_visualizations(
        original: np.ndarray,
        anomaly_map: np.ndarray,
        mask: np.ndarray,
    ) -> dict[str, str]:
        height, width = original.shape[:2]

        normalized = cv2.normalize(
            anomaly_map, None, 0, 255, cv2.NORM_MINMAX
        ).astype(np.uint8)

        normalized = cv2.resize(
            normalized, (width, height), interpolation=cv2.INTER_CUBIC
        )

        mask = cv2.resize(
            mask.astype(np.uint8), (width, height), interpolation=cv2.INTER_NEAREST
        )
        mask = np.where(mask > 0, 255, 0).astype(np.uint8)

        heatmap = cv2.applyColorMap(normalized, cv2.COLORMAP_JET)
        overlay = original.copy()
        blended = cv2.addWeighted(original, 0.55, heatmap, 0.45, 0)
        overlay[mask > 0] = blended[mask > 0]

        uid = uuid.uuid4().hex[:12]
        upload_dir = settings.abs_upload_dir

        filenames = {
            "heatmap_path": f"heatmap_{uid}.png",
            "mask_path": f"mask_{uid}.png",
            "overlay_path": f"overlay_{uid}.png",
        }

        cv2.imwrite(os.path.join(upload_dir, filenames["heatmap_path"]), heatmap)
        cv2.imwrite(os.path.join(upload_dir, filenames["mask_path"]), mask)
        cv2.imwrite(os.path.join(upload_dir, filenames["overlay_path"]), overlay)

        return {
            key: os.path.join(settings.UPLOAD_DIR, name).replace("\\", "/")
            for key, name in filenames.items()
        }

    @classmethod
    @contextmanager
    def _trusted_checkpoint_loading(cls):
        """Allow loading only the locally packaged trusted model checkpoints."""
        import torch

        original_load = torch.load

        def load_local_checkpoint(*args: Any, **kwargs: Any):
            source = args[0] if args else kwargs.get("f", "")

            # Lightning can pass either a checkpoint path or an open file object.
            path_source = (
                source
                if isinstance(source, (str, os.PathLike))
                else getattr(source, "name", None)
            )

            if path_source:
                checkpoint = Path(path_source).resolve()
                model_root = Path(settings.abs_model_dir).resolve()

                if model_root not in checkpoint.parents:
                    raise ValueError(
                        "Refusing to load a checkpoint outside the configured model directory."
                    )

            kwargs["weights_only"] = False
            return original_load(*args, **kwargs)

        torch.load = load_local_checkpoint

        try:
            yield
        finally:
            torch.load = original_load

    @classmethod
    def _get_trained_model(cls, category: str):
        if category in cls._models:
            return cls._models[category]

        with cls._model_lock:
            if category in cls._models:
                return cls._models[category]

            checkpoint = Path(
                settings.abs_model_dir,
                settings.PRIMARY_MODEL,
                f"{category}.ckpt",
            )

            if not checkpoint.is_file():
                raise ValueError(
                    f"No trained checkpoint is installed for category '{category}'."
                )

            try:
                from anomalib.models import Patchcore
            except ImportError as exc:
                raise ValueError(
                    "The trained-model dependency is missing. "
                    "Rebuild the backend image after installing anomalib."
                ) from exc

            with cls._trusted_checkpoint_loading():
                model = Patchcore.load_from_checkpoint(
                    checkpoint,
                    map_location="cpu",
                )

            model.eval()
            cls._models[category] = model

            logger.info(
                "Loaded trained PatchCore checkpoint for category '%s'.",
                category,
            )

            return model

    @classmethod
    def _predict_trained(
        cls,
        full_image_path: str,
        category: str,
    ) -> dict[str, Any]:
        try:
            from anomalib.data import PredictDataset
            from anomalib.engine import Engine
        except ImportError as exc:
            raise ValueError(
                "The trained-model dependency is missing. "
                "Rebuild the backend image after installing anomalib."
            ) from exc

        model = cls._get_trained_model(category)

        if cls._engine is None:
            cls._engine = Engine(
                accelerator="cpu",
                devices=1,
                logger=False,
                enable_progress_bar=False,
                enable_model_summary=False,
                default_root_dir=settings.abs_reports_dir,
            )

        prediction = cls._engine.predict(
            model=model,
            dataset=PredictDataset(path=full_image_path),
        )[0]

        def to_numpy(value: Any) -> np.ndarray:
            if hasattr(value, "detach"):
                return value.detach().cpu().numpy()
            return np.asarray(value)

        anomaly_map = np.squeeze(
            to_numpy(prediction.anomaly_map)
        ).astype(np.float32)

        mask = np.squeeze(
            to_numpy(prediction.pred_mask)
        ).astype(np.uint8)

        score = float(np.squeeze(to_numpy(prediction.pred_score)))
        label = int(np.squeeze(to_numpy(prediction.pred_label)))

        return {
            "anomaly_map": anomaly_map,
            "mask": mask,
            "anomaly_score": max(0.0, min(1.0, score)),
            "prediction": "Anomalous" if label else "Normal",
        }

    @classmethod
    def _predict_demo(cls, original: np.ndarray) -> dict[str, Any]:
        """Clearly marked OpenCV-only fallback for offline UI development."""
        gray = cv2.cvtColor(original, cv2.COLOR_BGR2GRAY)
        blur = cv2.GaussianBlur(gray, (7, 7), 0)

        energy = cv2.normalize(
            np.uint8(np.absolute(cv2.Laplacian(blur, cv2.CV_64F))),
            None,
            0,
            255,
            cv2.NORM_MINMAX,
        )

        threshold = min(
            220,
            max(120, int(float(energy.mean() + 1.2 * energy.std()))),
        )

        _, mask = cv2.threshold(energy, threshold, 255, cv2.THRESH_BINARY)

        score = float(
            min(
                1.0,
                (np.count_nonzero(mask) / mask.size * 3.5)
                + (energy.mean() / 255.0 * 0.4),
            )
        )

        return {
            "anomaly_map": energy.astype(np.float32),
            "mask": mask,
            "anomaly_score": score,
            "prediction": (
                "Anomalous"
                if score >= settings.ML_CONFIDENCE_THRESHOLD
                else "Normal"
            ),
        }

    @classmethod
    def predict(
        cls,
        image_path: str,
        category: str | None = None,
        _threshold: float | None = None,
    ) -> dict[str, Any]:
        started = time.perf_counter()
        full_image_path = cls._resolve_image_path(image_path)

        original = cv2.imread(full_image_path)

        if original is None:
            raise ValueError("Unable to read the uploaded image.")

        selected_category = (category or "").strip().lower()

        if settings.DEMO_MODE:
            model_result = cls._predict_demo(original)
        else:
            if selected_category not in settings.SUPPORTED_CATEGORIES:
                supported = ", ".join(sorted(settings.SUPPORTED_CATEGORIES))
                raise ValueError(
                    f"Unsupported category. Select one of: {supported}."
                )

            model_result = cls._predict_trained(
                full_image_path,
                selected_category,
            )

        visuals = cls._write_visualizations(
            original,
            model_result["anomaly_map"],
            model_result["mask"],
        )

        score = model_result["anomaly_score"]

        result = {
            "original_image_path": image_path.replace("\\", "/"),
            **visuals,
            "anomaly_score": round(score, 4),
            "confidence": round(max(score, 1.0 - score), 4),
            "prediction": model_result["prediction"],
            "inference_time": round(time.perf_counter() - started, 4),
        }

        logger.info(
            "%s prediction completed for '%s' (%s).",
            "Demo" if settings.DEMO_MODE else "Trained",
            image_path,
            result["prediction"],
        )

        return result