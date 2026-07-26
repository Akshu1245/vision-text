import React, { useState, useContext } from 'react';
import { DetectionContext } from '../../context/DetectionContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import SectionTitle from '../../components/common/SectionTitle';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Badge from '../../components/common/Badge';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
    Tooltip as ChartTooltip
} from 'recharts';
import {
    Database, Plus, Trash2, FolderOpen, Calendar, Image, Tag,
    TrendingUp, BarChart2, CheckCircle
} from 'lucide-react';

const Datasets = () => {
    const { datasets, addDataset, deleteDataset } = useContext(DetectionContext);
    const [showAddModal, setShowAddModal] = useState(false);

    // New Dataset form states
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('Manufacturing');
    const [customCategories, setCustomCategories] = useState('defect, scratch, stain');

    // Submit new dataset
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        // Parse categories
        const categoriesList = customCategories
            .split(',')
            .map(c => c.trim().toLowerCase())
            .filter(c => c !== '');

        // Always include normal as a baseline class
        if (!categoriesList.includes('normal')) {
            categoriesList.push('normal');
        }

        addDataset({
            name,
            description,
            category,
            categories: categoriesList
        });

        // Reset controls
        setName('');
        setDescription('');
        setCategory('Manufacturing');
        setCustomCategories('defect, scratch, stain');
        setShowAddModal(false);
    };

    const handleDelete = (id, label) => {
        if (confirm(`Are you sure you want to delete dataset "${label}"? This will prune its connection links.`)) {
            deleteDataset(id);
        }
    };

    // Recharts: Image Volumes data per dataset
    const chartData = datasets.map(d => ({
        name: d.name.split(' ')[0], // Short name
        'Image Count': d.imagesCount || 0
    }));

    return (
        <div className="space-y-6 font-sans">
            <SectionTitle
                title="Dataset Repositories"
                subtitle="Manage and register image directories and feature labels for machine vision pipelines."
                actions={
                    <Button
                        variant="gradient"
                        onClick={() => setShowAddModal(true)}
                        icon={Plus}
                    >
                        Register Dataset
                    </Button>
                }
            />

            {/* METRICS & CHARTS GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Datasets summary indicators */}
                <div className="space-y-4">
                    <Card className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold tracking-wider uppercase block">Total Installed Images</span>
                                <span className="text-2xl font-black text-slate-800 dark:text-slate-100 block mt-2">
                                    {datasets.reduce((acc, curr) => acc + (curr.imagesCount || 0), 0).toLocaleString()}
                                </span>
                            </div>
                            <span className="p-3 bg-blue-50 dark:bg-blue-950/20 text-primary-500 rounded-xl"><Image size={24} /></span>
                        </div>
                    </Card>

                    <Card className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold tracking-wider uppercase block">Active Class Tags</span>
                                <span className="text-2xl font-black text-slate-800 dark:text-slate-100 block mt-2">
                                    {datasets.reduce((acc, curr) => acc + curr.categories.length, 0)} Tags
                                </span>
                            </div>
                            <span className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-xl"><Tag size={24} /></span>
                        </div>
                    </Card>
                </div>

                {/* Volume chart */}
                <Card title="Image Directory Capacities" subtitle="Assigned image assets per active repository" className="lg:col-span-2">
                    <div className="h-44 mt-2">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} margin={{ left: -25, right: 0, top: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} />
                                <YAxis stroke="#94A3B8" fontSize={10} />
                                <ChartTooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                                <Bar dataKey="Image Count" fill="#2563EB" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>

            {/* CORE DATASETS LIST */}
            <h4 className="text-sm font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase select-none mb-1">Registered Directories</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                {datasets.map((ds) => (
                    <Card
                        key={ds.id}
                        title={ds.name}
                        subtitle={`Scope: ${ds.category}`}
                        actions={
                            <Button
                                variant="secondary"
                                size="sm"
                                className="py-1 px-1.5 border-none hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/10 text-slate-400"
                                onClick={() => handleDelete(ds.id, ds.name)}
                                icon={Trash2}
                            />
                        }
                    >
                        <div className="space-y-4 text-xs font-semibold text-slate-550 dark:text-slate-400">
                            <p className="leading-relaxed leading-5 text-slate-500 dark:text-slate-400">{ds.description}</p>

                            {/* Tag classes */}
                            <div className="space-y-1.5">
                                <span className="text-[10px] text-slate-450 dark:text-slate-500 block uppercase">Supervised Categories</span>
                                <div className="flex flex-wrap gap-1.5">
                                    {ds.categories.map((c) => (
                                        <span
                                            key={c}
                                            className={`px-2 py-0.5 rounded text-[10px] font-mono capitalize ${c === 'normal'
                                                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350'
                                                    : 'bg-primary-50 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400'
                                                }`}
                                        >
                                            {c.replace('_', ' ')}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Created & image counts */}
                            <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 text-[10px] text-slate-400">
                                <span className="flex items-center gap-1"><Calendar size={13} /> Created: {ds.created}</span>
                                <span className="flex items-center gap-1"><FolderOpen size={13} /> {ds.imagesCount || 0} Assets</span>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            {/* REGISTRATION DIALOG MODAL */}
            <Modal
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                title="Register New Image Dataset"
                actions={
                    <>
                        <Button variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
                        <Button variant="gradient" onClick={handleSubmit}>Register Dataset</Button>
                    </>
                }
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Dataset Name"
                        id="ds_name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Steel Plate Corrosion Maps"
                        required
                    />

                    <div className="space-y-1.5 w-full">
                        <label className="block text-xs font-semibold text-slate-500 capitalize">Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Provide context regarding surface inspect materials, camera setups, etc."
                            rows={3}
                            className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#08152e] text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="Domain Category"
                            id="ds_cat"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            placeholder="e.g. Infrastructure, Electronics"
                        />

                        <Input
                            label="Anomaly Class Tags (comma separated)"
                            id="ds_classes"
                            value={customCategories}
                            onChange={(e) => setCustomCategories(e.target.value)}
                            placeholder="crack, scratch, stain"
                        />
                    </div>

                    <div className="p-3 bg-primary-50/50 dark:bg-primary-950/15 border border-primary-100 dark:border-primary-900/20 text-[11px] text-slate-500 dark:text-slate-400 leading-normal rounded-xl">
                        <span className="font-bold text-primary-650 dark:text-primary-400">Security Check:</span> Instantly maps input images to localized edge nodes. The directory structure will build validation profiles automatically under ML paths.
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Datasets;
