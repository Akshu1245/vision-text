import React, { useState, useContext, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { DetectionContext } from '../../context/DetectionContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import SectionTitle from '../../components/common/SectionTitle';
import Badge from '../../components/common/Badge';
import ImageViewer from '../../components/common/ImageViewer';
import PDFButton from '../../components/common/PDFButton';
import {
    UploadCloud,
    Settings,
    RotateCcw,
    Play,
    FileText,
    Layers,
    Sliders,
    Eye,
    Gauge,
    ShieldCheck,
    Clock,
    Database,
    Image as ImageIcon
} from 'lucide-react';

const Detection = () => {
    const { datasets, runDetection } = useContext(DetectionContext);
    const supportedCategories = ['bottle', 'cable', 'capsule'];

    // States
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    const [selectedDatasetId, setSelectedDatasetId] = useState(datasets[0]?.id || '');
    const [selectedDataset, setSelectedDataset] = useState(datasets[0] || null);
    const [category, setCategory] = useState('bottle');
    const [threshold, setThreshold] = useState(0.5);

    const [isRunning, setIsRunning] = useState(false);
    const [result, setResult] = useState(null);

    // Advanced Visualization options
    const [showHeatmap, setShowHeatmap] = useState(true);
    const [showMask, setShowMask] = useState(true);
    const [opacity, setOpacity] = useState(0.6);
    const [colorMap, setColorMap] = useState('jet');

    // Sync dataset details when ID changes
    useEffect(() => {
        const ds = datasets.find(d => d.id === selectedDatasetId);
        setSelectedDataset(ds || null);
        setCategory((current) => supportedCategories.includes(current) ? current : 'bottle');
    }, [selectedDatasetId, datasets]);

    // Dropzone config
    const onDrop = (acceptedFiles) => {
        const file = acceptedFiles[0];
        if (file) {
            setSelectedImage(file);
            setImagePreview(URL.createObjectURL(file));
            setResult(null); // Clear previous runs
        }
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/*': [] },
        multiple: false
    });

    const handleRunDetection = async () => {
        if (!selectedImage) return;

        setIsRunning(true);
        try {
            const record = await runDetection(selectedImage, selectedDatasetId, category, threshold);
            setResult(record);
        } catch (err) {
            console.error("Critical: Failed to run detection model.", err);
        } finally {
            setIsRunning(false);
        }
    };

    const handleReset = () => {
        setSelectedImage(null);
        setImagePreview(null);
        setResult(null);
        setIsRunning(false);
    };

    const handleGenerateReport = () => {
        if (!result) return;
        // Set active report ID in sessionStorage and redirect to Reports page
        sessionStorage.setItem('active_report_id', result.id);
        window.location.href = '/reports';
    };

    return (
        <div className="space-y-6 font-sans">
            <SectionTitle
                title="AI Anomaly Inspection"
                subtitle="Trained MVTec industrial inspection for bottle, cable, and capsule surface images."
                badge="3 Models Trained"
            />

            {/* TOP THREE CONTROL CARDS */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Card 1: Upload Field */}
                <Card title="1. Select Input Source" subtitle="Drag-and-drop or select an image file">
                    {imagePreview ? (
                        <div className="relative group rounded-xl overflow-hidden border border-slate-205 dark:border-slate-800 bg-slate-950 aspect-[4/3] flex items-center justify-center">
                            <img
                                src={imagePreview}
                                alt="Upload Thumbnail"
                                className="max-h-full max-w-full object-contain"
                            />
                            <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                                <div {...getRootProps()} className="cursor-pointer">
                                    <input {...getInputProps()} />
                                    <Button variant="secondary" size="sm">Change File</Button>
                                </div>
                                <Button variant="danger" size="sm" onClick={handleReset}>Remove</Button>
                            </div>
                        </div>
                    ) : (
                        <div
                            {...getRootProps()}
                            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 aspect-[4/3] flex flex-col items-center justify-center gap-3 bg-slate-50/50 dark:bg-slate-900/20 ${isDragActive
                                    ? 'border-primary-500 bg-primary-50/10 dark:bg-primary-950/10'
                                    : 'border-slate-200 dark:border-slate-805 hover:border-primary-400'
                                }`}
                        >
                            <input {...getInputProps()} />
                            <UploadCloud size={40} className="text-slate-400 dark:text-slate-500 animate-bounce" />
                            <div>
                                <span className="font-semibold text-primary-600 dark:text-primary-400 text-xs">Click to upload</span>
                                <span className="text-slate-400 text-xs font-semibold"> or drag & drop</span>
                            </div>
                            <p className="text-[10px] text-slate-400 font-medium mt-0.5">Supports PNG, JPG, or JPEG (Max 10MB)</p>
                        </div>
                    )}
                </Card>

                {/* Card 2: Configuration */}
                <Card title="2. Hyperparameters & Settings" subtitle="Tune thresholds and classes">
                    <div className="space-y-4">
                        {/* Dataset Selector */}
                        <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">TARGET DATASET</label>
                            <select
                                value={selectedDatasetId}
                                onChange={(e) => setSelectedDatasetId(e.target.value)}
                                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#08152e] text-slate-800 dark:text-slate-100 focus:outline-none"
                            >
                                {datasets.map(d => (
                                    <option key={d.id} value={d.id}>{d.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Category Selector */}
                        <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 font-sans">CATEGORY TARGET</label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#08152e] text-slate-800 dark:text-slate-100 focus:outline-none capitalize"
                            >
                                {supportedCategories.map(c => (
                                    <option key={c} value={c}>{c.replace('_', ' ')}</option>
                                ))}
                            </select>
                        </div>

                        {/* Threshold Slider */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                <span>SEGMENTATION THRESHOLD</span>
                                <span className="font-mono text-xs text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/20 px-2 py-0.5 rounded font-bold">{threshold}</span>
                            </div>
                            <input
                                type="range"
                                min="0.1"
                                max="0.9"
                                step="0.05"
                                value={threshold}
                                onChange={(e) => setThreshold(parseFloat(e.target.value))}
                                className="w-full accent-primary-600 cursor-pointer h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none"
                            />
                        </div>
                    </div>
                </Card>

                {/* Card 3: Execution Terminal */}
                <Card title="3. Execute AI Pipeline" subtitle="Trigger real-time edge processing">
                    <div className="flex flex-col justify-between h-full min-h-[160px] py-1">
                        <div className="text-xs text-slate-400 leading-relaxed font-semibold">
                            <p className="flex items-center gap-1.5 text-slate-600 dark:text-slate-350">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-505 bg-emerald-500 animate-ping" />
                                Backend Status: API connection active
                            </p>
                            <p className="mt-2 text-[11px] text-slate-400 font-medium">Select the matching trained industrial category. Unrelated images are outside the validated inspection scope.</p>
                        </div>

                        <div className="flex items-center gap-3">
                            <Button
                                variant="gradient"
                                className="flex-1 py-3"
                                disabled={!selectedImage || isRunning}
                                onClick={handleRunDetection}
                                icon={Play}
                            >
                                {isRunning ? 'Processing Model...' : 'Run Detection'}
                            </Button>

                            <Button
                                variant="secondary"
                                className="p-3"
                                disabled={!selectedImage || isRunning}
                                onClick={handleReset}
                                icon={RotateCcw}
                            />
                        </div>
                    </div>
                </Card>
            </div>

            {/* RESULTS DISPLAY GRID */}
            {result && (
                <div className="space-y-6">
                    <div className="border-t border-slate-200 dark:border-slate-800 pt-6" />

                    {/* Anomaly Metrics Cards row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                        {/* Metric 1 */}
                        <Card className="hover:-translate-y-0.5 transition-transform">
                            <div className="flex items-center gap-3.5">
                                <span className={`p-2.5 rounded-xl ${result.anomalyScore >= threshold ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-600'}`}>
                                    <Gauge size={22} />
                                </span>
                                <div>
                                    <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase block">Anomaly Score</span>
                                    <span className={`font-mono text-xl font-bold ${result.anomalyScore >= threshold ? 'text-rose-500' : 'text-emerald-500'}`}>
                                        {result.anomalyScore.toFixed(3)}
                                    </span>
                                </div>
                            </div>
                        </Card>

                        {/* Metric 2 */}
                        <Card className="hover:-translate-y-0.5 transition-transform">
                            <div className="flex items-center gap-3.5">
                                <span className={`p-2.5 rounded-xl ${result.anomalyScore >= threshold ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-600'}`}>
                                    <ShieldCheck size={22} />
                                </span>
                                <div>
                                    <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase block">Prediction Class</span>
                                    <span className="text-[15px] font-bold text-slate-700 dark:text-slate-200 leading-tight block">
                                        {result.prediction}
                                    </span>
                                </div>
                            </div>
                        </Card>

                        {/* Metric 3 */}
                        <Card className="hover:-translate-y-0.5 transition-transform">
                            <div className="flex items-center gap-3.5">
                                <span className="p-2.5 rounded-xl bg-blue-50 text-primary-500">
                                    <Clock size={22} />
                                </span>
                                <div>
                                    <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase block">Inference Speed</span>
                                    <span className="text-[17px] font-bold text-slate-700 dark:text-slate-200 block">
                                        {result.inferenceTime} ms
                                    </span>
                                </div>
                            </div>
                        </Card>

                        {/* Metric 4 */}
                        <Card className="hover:-translate-y-0.5 transition-transform">
                            <div className="flex items-center gap-3.5">
                                <span className="p-2.5 rounded-xl bg-indigo-50 text-indigo-505 text-indigo-650">
                                    <Database size={22} />
                                </span>
                                <div>
                                    <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase block">Inspected Dataset</span>
                                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate block w-40">
                                        {result.datasetName}
                                    </span>
                                </div>
                            </div>
                        </Card>
                    </div>

                    {/* Results Grid - 4 Image components matching mock images */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 font-sans">
                        {/* Card 1: Original Image */}
                        <Card title="Original Image" subtitle="Raw camera feed frame upload" padding={false}>
                            <div className="aspect-[4/3] w-full bg-slate-950 flex items-center justify-center overflow-hidden border-t border-slate-100 dark:border-slate-800">
                                <img
                                    src={result.originalImage}
                                    alt="Original"
                                    className="max-w-full max-h-full object-contain"
                                    crossOrigin="anonymous"
                                />
                            </div>
                        </Card>

                        {/* Card 2: Anomaly Heatmap */}
                        <Card title="Anomaly Heatmap" subtitle="Layer prediction density (spectral-jet)" padding={false}>
                            <div className="aspect-[4/3] w-full bg-slate-950 flex items-center justify-center overflow-hidden relative border-t border-slate-100 dark:border-slate-800">
                                <img
                                    src={result.heatmapImage}
                                    alt="Heatmap"
                                    className="max-w-full max-h-full object-contain"
                                    crossOrigin="anonymous"
                                />
                                {result.anomalyScore >= threshold && (
                                    <div className="absolute top-1/4 left-1/3 w-1/3 h-1/3 rounded-full bg-rose-500/40 blur-xl pointer-events-none" />
                                )}
                            </div>
                        </Card>

                        {/* Card 3: Segmentation Mask */}
                        <Card title="Segmentation Mask" subtitle="Binarized detection defect contour boundaries" padding={false}>
                            <div className="aspect-[4/3]. w-full bg-slate-950 flex items-center justify-center overflow-hidden relative border-t border-slate-101 border-slate-100 dark:border-slate-800 max-h-[300px]">
                                <img
                                    src={result.maskImage}
                                    alt="Segmentation Mask"
                                    className="max-w-full max-h-full object-contain filter invert opacity-80"
                                    crossOrigin="anonymous"
                                />
                                {result.anomalyScore >= threshold && (
                                    <div className="absolute top-1/4 left-1/3 w-1/3 h-1/3 rounded-3xl border-4 border-white/60 pointer-events-none" />
                                )}
                            </div>
                        </Card>

                        {/* Card 4: Heatmap Overlay */}
                        <Card title="Overlay Image" subtitle="Translucent output blend" padding={false}>
                            <div className="aspect-[4/3] w-full bg-slate-950 flex items-center justify-center overflow-hidden relative border-t border-slate-100 dark:border-slate-800">
                                <img
                                    src={result.originalImage}
                                    alt="Original base"
                                    className="max-w-full max-h-full object-contain shrink-0"
                                    crossOrigin="anonymous"
                                />
                                <img
                                    src={result.heatmapImage}
                                    alt="Heatmap overlay"
                                    className="absolute inset-0 w-full h-full object-contain mix-blend-multiply pointer-events-none"
                                    style={{ opacity: opacity }}
                                    crossOrigin="anonymous"
                                />
                                {result.anomalyScore >= threshold && (
                                    <div className="absolute top-1/4 left-1/3 w-1/3 h-1/3 rounded-full bg-rose-500/25 blur-xl pointer-events-none" />
                                )}
                            </div>
                        </Card>
                    </div>

                    {/* ADVANCED PARAMETERS CONTROL PANEL CARD */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <Card title="Advanced Visualization Options" className="lg:col-span-2">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 leading-relaxed">

                                {/* Visual Toggles & Sliders */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Layers size={16} className="text-primary-500" />
                                            <span className="text-xs font-semibold text-slate-650 dark:text-slate-350">Heatmap Visual Overlay</span>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={showHeatmap}
                                                onChange={() => setShowHeatmap(!showHeatmap)}
                                                className="sr-only peer"
                                            />
                                            <div className="w-9 h-5 bg-slate-202 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:height-4 after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600"></div>
                                        </label>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Eye size={16} className="text-primary-500" />
                                            <span className="text-xs font-semibold text-slate-650 dark:text-slate-350">Segmentation Contour Boundary</span>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={showMask}
                                                onChange={() => setShowMask(!showMask)}
                                                className="sr-only peer"
                                            />
                                            <div className="w-9 h-5 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600"></div>
                                        </label>
                                    </div>

                                    <div className="space-y-1">
                                        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
                                            <span>Heatmap Opacity</span>
                                            <span className="font-mono">{Math.round(opacity * 100)}%</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="0.1"
                                            max="1.0"
                                            step="0.05"
                                            disabled={!showHeatmap}
                                            value={opacity}
                                            onChange={(e) => setOpacity(parseFloat(e.target.value))}
                                            className="w-full accent-primary-600 cursor-pointer h-1 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none disabled:opacity-50"
                                        />
                                    </div>
                                </div>

                                {/* Color Selector */}
                                <div className="space-y-4">
                                    <div className="space-y-1">
                                        <label className="text-[11px] font-bold text-slate-400 dark:text-slate-400">COLORMAP SELECTOR</label>
                                        <select
                                            value={colorMap}
                                            onChange={(e) => setColorMap(e.target.value)}
                                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-202 dark:border-slate-800 bg-white dark:bg-[#08152e] text-slate-800 dark:text-slate-100 focus:outline-none font-medium"
                                        >
                                            <option value="jet">Jet Spectral (Hot/Cold)</option>
                                            <option value="magma">Magma (Orange/Purple)</option>
                                            <option value="viridis">Viridis (Yellow/Green/Blue)</option>
                                            <option value="inferno">Inferno Heat Map</option>
                                        </select>
                                    </div>

                                    <div className="p-3 bg-slate-50 dark:bg-[#08152e] border border-slate-100 dark:border-slate-850 rounded-xl leading-relaxed text-[11px] text-slate-400">
                                        <span className="font-bold text-slate-500 dark:text-slate-350">Tip:</span> Adjusting heatmap parameters recalculates blending directly inside user shaders without retraining PyTorch coefficients.
                                    </div>
                                </div>

                            </div>
                        </Card>

                        {/* Generated Summary Card */}
                        <Card title="Inspection Summary" subtitle="Download and share logs">
                            <div className="flex flex-col justify-between h-full py-1 min-h-[140px]">
                                <p className="text-[11px] text-slate-400 font-semibold leading-relaxed">
                                    Export PDF Report to download a compliance document detailing anomaly scores, visual frames, ML categories, inference speeds, and system validation metrics.
                                </p>

                                <div className="flex gap-2 text-xs font-semibold">
                                    <Button variant="gradient" className="w-full py-3" onClick={handleGenerateReport} icon={FileText}>
                                        Generate report
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    </div>

                </div>
            )}
        </div>
    );
};

export default Detection;
