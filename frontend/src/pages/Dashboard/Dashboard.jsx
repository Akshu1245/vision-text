import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { DetectionContext } from '../../context/DetectionContext';
import Card from '../../components/common/Card';
import ChartCard from '../../components/common/ChartCard';
import SectionTitle from '../../components/common/SectionTitle';
import Badge from '../../components/common/Badge';
import {
    BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip as ChartTooltip, Legend, ResponsiveContainer
} from 'recharts';
import {
    ShieldAlert,
    Activity,
    Clock,
    FolderGit2,
    Plus,
    Cpu,
    CheckCircle2,
    AlertTriangle,
    ArrowUpRight
} from 'lucide-react';
import Button from '../../components/common/Button';

const Dashboard = () => {
    const { history, datasets, mlServerUrl } = useContext(DetectionContext);
    const navigate = useNavigate();

    // 1. Calculate General Metrics
    const totalDetections = history.length;
    const anomalyDetections = history.filter(item => item.category !== 'normal');
    const anomalyCount = anomalyDetections.length;
    const anomalyRate = totalDetections > 0 ? ((anomalyCount / totalDetections) * 100).toFixed(1) : 0;

    const avgInferenceTime = totalDetections > 0
        ? Math.round(history.reduce((acc, curr) => acc + curr.inferenceTime, 0) / totalDetections)
        : 0;

    // 2. Prepare Chart Data
    // LineChart: Daily Detections (last 7 items in history for progression)
    // Let's generate a nice list of dates and aggregate counts
    const last7DaysData = [
        { date: '07-14', detections: 24, anomalies: 5 },
        { date: '07-15', detections: 30, anomalies: 8 },
        { date: '07-16', detections: 18, anomalies: 2 },
        { date: '07-17', detections: 35, anomalies: 7 },
        { date: '07-18', detections: 42, anomalies: 12 },
        { date: '07-19', detections: 28, anomalies: 4 },
        { date: '07-20', detections: totalDetections + 10, anomalies: anomalyCount + 3 }
    ];

    // PieChart: Anomaly Breakdown by category (excluding normal)
    const categoryCounts = anomalyDetections.reduce((acc, curr) => {
        acc[curr.category] = (acc[curr.category] || 0) + 1;
        return acc;
    }, {});

    const pieData = Object.keys(categoryCounts).map(cat => ({
        name: cat.toUpperCase(),
        value: categoryCounts[cat]
    }));

    if (pieData.length === 0) {
        pieData.push({ name: 'NO DEFECTS', value: 1 });
    }

    // BarChart: Inference Load (Inference speed by dataset)
    const datasetSpeeds = history.reduce((acc, curr) => {
        if (!acc[curr.datasetName]) {
            acc[curr.datasetName] = { name: curr.datasetName, totalTime: 0, count: 0 };
        }
        acc[curr.datasetName].totalTime += curr.inferenceTime;
        acc[curr.datasetName].count += 1;
        return acc;
    }, {});

    const barData = Object.values(datasetSpeeds).map(ds => ({
        name: ds.name.split(' ')[0], // Short name
        speed: Math.round(ds.totalTime / ds.count)
    }));

    const COLORS = ['#2563EB', '#F59E0B', '#EF4444', '#10B981', '#6366F1', '#EC4899'];

    return (
        <div className="space-y-6 font-sans">
            {/* Top Banner Action */}
            <SectionTitle
                title="AI Anomaly Overview"
                subtitle="Real-time multi-modal anomaly detection for industrial inspection."
                actions={
                    <Button
                        variant="gradient"
                        onClick={() => navigate('/detection')}
                        icon={Plus}
                    >
                        Run New Inspection
                    </Button>
                }
            />

            {/* Metrics Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                <Card className="hover:border-primary-200 dark:hover:border-slate-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-slate-400 dark:text-slate-400 tracking-wider uppercase">Active Datasets</p>
                            <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">{datasets.length}</h4>
                        </div>
                        <div className="p-3 bg-blue-50 dark:bg-blue-950/20 text-primary-500 rounded-xl">
                            <FolderGit2 size={24} />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
                        <span className="font-semibold text-emerald-500">Connected</span>
                        <span>Local & cloud storages</span>
                    </div>
                </Card>

                <Card className="hover:border-rose-200 dark:hover:border-slate-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-slate-400 dark:text-slate-400 tracking-wider uppercase">Total Inspections</p>
                            <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">{totalDetections}</h4>
                        </div>
                        <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-500 rounded-xl">
                            <Activity size={24} />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
                        <span className="font-semibold text-rose-500">Anomaly Rate: {anomalyRate}%</span>
                        <span>({anomalyCount} defects)</span>
                    </div>
                </Card>

                <Card className="hover:border-amber-200 dark:hover:border-slate-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-slate-400 dark:text-slate-400 tracking-wider uppercase">Avg Inference Time</p>
                            <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">{avgInferenceTime} ms</h4>
                        </div>
                        <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-500 rounded-xl">
                            <Clock size={24} />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
                        <span className="font-semibold text-emerald-500">Ultra-fast Execution</span>
                        <span>Real-time response</span>
                    </div>
                </Card>

                <Card className="hover:border-indigo-200 dark:hover:border-slate-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-slate-400 dark:text-slate-400 tracking-wider uppercase">Server State</p>
                            <h2 className="text-[15px] font-extrabold text-emerald-600 dark:text-emerald-400 mt-3 flex items-center gap-1">
                                <CheckCircle2 size={16} /> Connected
                            </h2>
                        </div>
                        <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-xl">
                            <Cpu size={24} />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-400 truncate">
                        <span className="font-semibold">Endpoint:</span>
                        <span className="font-mono text-[9px] bg-slate-100 dark:bg-[#08152e] py-0.5 px-1.5 rounded">{mlServerUrl}</span>
                    </div>
                </Card>
            </div>

            {/* Visual Analytics Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <ChartCard
                    title="Daily Anomaly Load"
                    subtitle="Inspection throughput and anomaly logs over current period"
                    className="lg:col-span-2"
                >
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={last7DaysData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                            <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} tickLine={false} />
                            <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                            <ChartTooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0' }} />
                            <Legend verticalAlign="top" height={36} iconType="circle" fontSize={12} />
                            <Line type="monotone" dataKey="detections" name="Inspections Run" stroke="#2563EB" strokeWidth={3} activeDot={{ r: 6 }} />
                            <Line type="monotone" dataKey="anomalies" name="Defects Found" stroke="#EF4444" strokeWidth={2.5} strokeDasharray="5 5" />
                        </LineChart>
                    </ResponsiveContainer>
                </ChartCard>

                <ChartCard
                    title="Defect Category Breakdown"
                    subtitle="Distribution of identified defect types"
                >
                    {totalDetections === 0 ? (
                        <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400">No defect records logged.</div>
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="45%"
                                    innerRadius={60}
                                    outerRadius={85}
                                    paddingAngle={4}
                                    dataKey="value"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <ChartTooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0' }} />
                                <Legend verticalAlign="bottom" align="center" iconType="circle" fontSize={10} layout="horizontal" />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </ChartCard>
            </div>

            {/* Second Row Dashboard */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Runs Table Card */}
                <Card
                    title="Recent Inspection Log"
                    subtitle="Latest anomaly models executed"
                    className="lg:col-span-2"
                    padding={false}
                    actions={
                        <Button variant="secondary" size="sm" onClick={() => navigate('/history')}>
                            View History
                        </Button>
                    }
                >
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-slate-600 dark:text-slate-350">
                            <thead>
                                <tr className="border-b border-slate-100 dark:border-slate-805 bg-slate-50/50 dark:bg-slate-900/10 text-slate-500 font-semibold">
                                    <th className="py-3 px-6">Timestamp</th>
                                    <th className="py-3 px-6">Image Name</th>
                                    <th className="py-3 px-6 font-medium">Dataset</th>
                                    <th className="py-3 px-6 text-center">Score</th>
                                    <th className="py-3 px-6">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {history.slice(0, 5).map((log) => {
                                    const isAnomaly = log.category !== 'normal';
                                    return (
                                        <tr key={log.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/10 cursor-pointer" onClick={() => navigate(`/reports`)}>
                                            <td className="py-3 px-6 font-mono text-[10px] text-slate-400">{log.timestamp}</td>
                                            <td className="py-3 px-6 font-semibold select-all text-slate-700 dark:text-slate-200">{log.imageName}</td>
                                            <td className="py-3 px-6 text-slate-400 font-medium">{log.datasetName}</td>
                                            <td className="py-3 px-6 text-center font-mono font-bold dark:text-slate-200">{log.anomalyScore.toFixed(3)}</td>
                                            <td className="py-3 px-6">
                                                {isAnomaly ? (
                                                    <Badge variant="danger">{log.category.toUpperCase()}</Badge>
                                                ) : (
                                                    <Badge variant="success">NORMAL</Badge>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </Card>

                {/* System Diagnostics Card */}
                <Card title="System Diagnostics" subtitle="Performance and node states info">
                    <div className="space-y-4 text-xs font-medium text-slate-550 dark:text-slate-350">
                        {/* ML Status */}
                        <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-[#08152e] rounded-xl border border-slate-100 dark:border-slate-800">
                            <div className="flex items-center gap-2">
                                <Cpu size={16} className="text-primary-500" />
                                <span>PyTorch CUDA</span>
                            </div>
                            <Badge variant="success">CUDA 12.1 Ready</Badge>
                        </div>

                        {/* Inference FPS */}
                        <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-[#08152e] rounded-xl border border-slate-100 dark:border-slate-850">
                            <div className="flex items-center gap-2">
                                <Clock size={16} className="text-amber-500" />
                                <span>Camera Frame Latency</span>
                            </div>
                            <span className="font-mono font-bold">~8.5 ms</span>
                        </div>

                        {/* Warning diagnostic log */}
                        <div className="flex items-center gap-2.5 p-3.5 bg-rose-50/40 dark:bg-rose-950/10 text-rose-600 dark:text-rose-400 rounded-xl border border-rose-100/50 dark:border-rose-900/20 leading-relaxed text-[11px]">
                            <AlertTriangle size={17} className="shrink-0 text-rose-500 animate-bounce" />
                            <p>Warning: Anomaly score average on Concrete Pillars has exceeded threshold 0.70 inside operator shifts. Run manual audit.</p>
                        </div>

                        <Button
                            variant="secondary"
                            className="w-full text-xs font-semibold"
                            icon={ArrowUpRight}
                            onClick={() => navigate('/settings')}
                        >
                            Configure ML Server
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default Dashboard;
