import React, { useState } from 'react';
import { Maximize2, Layers, Eye, RefreshCw, ZoomIn, ZoomOut } from 'lucide-react';
import Button from './Button';

const ImageViewer = ({
    originalSrc,
    heatmapSrc,
    maskSrc,
    overlaySrc,
    anomalyScore = 0.0,
    className = ''
}) => {
    const [activeTab, setActiveTab] = useState('overlay'); // original, heatmap, mask, overlay
    const [opacity, setOpacity] = useState(0.6);
    const [zoomLevel, setZoomLevel] = useState(1);
    const [colorMap, setColorMap] = useState('jet');

    const tabs = [
        { id: 'original', label: 'Original', icon: Eye },
        { id: 'heatmap', label: 'Heatmap', icon: Layers },
        { id: 'mask', label: 'Mask', icon: Layers },
        { id: 'overlay', label: 'Overlay', icon: Layers }
    ];

    const handleZoom = (direction) => {
        if (direction === 'in') {
            setZoomLevel(prev => Math.min(prev + 0.25, 2.5));
        } else {
            setZoomLevel(prev => Math.max(prev - 0.25, 0.75));
        }
    };

    // Helper to determine image source to show
    const getDisplaySource = () => {
        switch (activeTab) {
            case 'original':
                return originalSrc || 'https://images.unsplash.com/photo-1537462715879-360eeb61a0bc?w=600&auto=format&fit=crop&q=70';
            case 'heatmap':
                return heatmapSrc || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&auto=format&fit=crop&q=70';
            case 'mask':
                return maskSrc || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&auto=format&fit=crop&q=70';
            case 'overlay':
            default:
                return overlaySrc || originalSrc || 'https://images.unsplash.com/photo-1537462715879-360eeb61a0bc?w=600&auto=format&fit=crop&q=70';
        }
    };

    return (
        <div className={`flex flex-col border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-900 text-slate-200 shadow-soft-lg font-sans ${className}`}>
            {/* Top Banner Toolbar */}
            <div className="px-5 py-3 border-b border-slate-805 bg-slate-950 flex flex-wrap items-center justify-between gap-3">
                {/* State Tabs */}
                <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${activeTab === tab.id
                                    ? 'bg-primary-600 text-white shadow-sm'
                                    : 'text-slate-400 hover:text-slate-200'
                                }`}
                        >
                            <tab.icon size={13} />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Toolbar Controls */}
                <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
                    <div className="flex items-center gap-2">
                        <button onClick={() => handleZoom('out')} className="hover:text-white p-1" title="Zoom Out"><ZoomOut size={16} /></button>
                        <span className="w-8 text-center">{Math.round(zoomLevel * 100)}%</span>
                        <button onClick={() => handleZoom('in')} className="hover:text-white p-1" title="Zoom In"><ZoomIn size={16} /></button>
                        <button onClick={() => setZoomLevel(1)} className="hover:text-white p-1 ml-1" title="Reset Zoom"><RefreshCw size={12} /></button>
                    </div>

                    <span className="w-px h-4 bg-slate-800" />

                    {/* Anomaly Badge summary */}
                    <div className="flex items-center gap-1.5">
                        <span className="text-slate-500">Score:</span>
                        <span className={`font-mono text-sm font-bold ${anomalyScore >= 0.5 ? 'text-rose-500' : 'text-emerald-500'}`}>
                            {anomalyScore.toFixed(3)}
                        </span>
                    </div>
                </div>
            </div>

            {/* Image Rendering Area */}
            <div className="relative aspect-video flex items-center justify-center overflow-hidden bg-slate-950/80 min-h-[300px]">
                {/* Dynamic Image */}
                <div
                    className="relative transition-transform duration-200 max-h-[85%] max-w-[90%]"
                    style={{ transform: `scale(${zoomLevel})` }}
                >
                    <img
                        src={getDisplaySource()}
                        alt="Anomaly Visualizer"
                        className="w-full h-full object-contain rounded-xl select-none"
                        crossOrigin="anonymous"
                    />

                    {/* If overlay tab, we can overlay heatmap dynamically with opacity */}
                    {activeTab === 'overlay' && heatmapSrc && (
                        <img
                            src={heatmapSrc}
                            alt="Heatmap Overlay"
                            className="absolute inset-0 w-full h-full object-contain rounded-xl select-none pointer-events-none transition-opacity duration-200 mix-blend-multiply"
                            style={{ opacity: opacity }}
                            crossOrigin="anonymous"
                        />
                    )}

                    {/* Anomaly Heatmap Tint Overlay for mock visualizer */}
                    {activeTab === 'overlay' && !heatmapSrc && anomalyScore >= 0.5 && (
                        <div
                            className="absolute top-1/3 left-1/3 w-1/4 h-1/4 rounded-full bg-rose-500/40 blur-xl pointer-events-none transition-opacity border-2 border-rose-500"
                            style={{ opacity: opacity }}
                        />
                    )}
                </div>

                {/* Scan lines anim when running model */}
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-b from-primary-500 to-transparent opacity-0 pointer-events-none border-b border-primary-500/50" />
            </div>

            {/* Detail adjustment pane */}
            {(activeTab === 'overlay' || activeTab === 'heatmap') && (
                <div className="px-5 py-4 border-t border-slate-805 bg-slate-950 flex flex-col md:flex-row md:items-center justify-between gap-4 font-sans text-xs">
                    <div className="flex items-center gap-3 w-full md:max-w-xs">
                        <span className="text-slate-400 font-semibold shrink-0">Overlay Opacity:</span>
                        <input
                            type="range"
                            min="0.1"
                            max="1.0"
                            step="0.05"
                            value={opacity}
                            onChange={(e) => setOpacity(parseFloat(e.target.value))}
                            className="w-full accent-primary-600 cursor-pointer h-1 bg-slate-800 rounded-lg appearance-none"
                        />
                        <span className="font-mono w-8 text-right font-bold">{Math.round(opacity * 100)}%</span>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-slate-400 font-semibold">Color Map:</span>
                        <select
                            value={colorMap}
                            onChange={(e) => setColorMap(e.target.value)}
                            className="bg-slate-900 border border-slate-800 text-slate-300 rounded-lg p-1.5 focus:outline-none focus:ring-1 focus:ring-primary-500 cursor-pointer font-medium"
                        >
                            <option value="jet">Spectral Jet (Hot/Cold)</option>
                            <option value="magma">Magma (Dark Orange/Purple)</option>
                            <option value="viridis">Viridis (Yellow/Green/Blue)</option>
                            <option value="binary">Opaque Binary (Black/White)</option>
                        </select>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ImageViewer;
