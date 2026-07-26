import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { DetectionContext } from '../../context/DetectionContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import SectionTitle from '../../components/common/SectionTitle';
import Badge from '../../components/common/Badge';
import Table from '../../components/common/Table';
import {
    Search, ArrowUpDown, Play, Trash2, Eye, ShieldAlert,
    ChevronLeft, ChevronRight, Download, RefreshCw, Calendar
} from 'lucide-react';

const History = () => {
    const { history, deleteReport } = useContext(DetectionContext);
    const navigate = useNavigate();

    // States
    const [searchTerm, setSearchTerm] = useState('');
    const [sortField, setSortField] = useState('timestamp');
    const [sortOrder, setSortOrder] = useState('desc'); // desc or asc

    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;

    const handleSort = (field) => {
        if (sortField === field) {
            setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortOrder('desc');
        }
        setCurrentPage(1);
    };

    const handleDelete = (id, e) => {
        if (e) e.stopPropagation();
        if (confirm("Are you sure you want to permanently delete this inspection log?")) {
            deleteReport(id);
        }
    };

    const handleReRun = (log, e) => {
        if (e) e.stopPropagation();
        // Redirect to detection screen
        navigate('/detection');
    };

    const handleViewReport = (id) => {
        sessionStorage.setItem('active_report_id', id);
        navigate('/reports');
    };

    // Searching logic
    const searchedData = history.filter(item => {
        return (
            item.imageName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.prediction.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.datasetName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.category.toLowerCase().includes(searchTerm.toLowerCase())
        );
    });

    // Sorting logic
    const sortedData = [...searchedData].sort((a, b) => {
        let rawA = a[sortField];
        let rawB = b[sortField];

        if (sortField === 'timestamp') {
            rawA = new Date(rawA).getTime();
            rawB = new Date(rawB).getTime();
        }

        if (rawA < rawB) return sortOrder === 'asc' ? -1 : 1;
        if (rawA > rawB) return sortOrder === 'asc' ? 1 : -1;
        return 0;
    });

    // Pagination logic
    const totalPages = Math.ceil(sortedData.length / itemsPerPage);
    const paginatedData = sortedData.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    // Headers defined for common UI Table binding
    const columns = [
        {
            key: 'timestamp',
            header: 'Inspection Date',
            render: (row) => (
                <div className="flex items-center gap-2 select-all">
                    <Calendar size={13} className="text-slate-400" />
                    <span className="font-mono text-[10px] text-slate-400">{row.timestamp}</span>
                </div>
            )
        },
        {
            key: 'imageName',
            header: 'Surface Image File',
            render: (row) => (
                <div className="flex items-center gap-3">
                    <div className="w-10 h-8 bg-slate-900 rounded overflow-hidden flex items-center justify-center border border-slate-100 shrink-0">
                        <img
                            src={row.originalImage}
                            alt="Mini"
                            className="max-h-full max-w-full object-cover"
                            crossOrigin="anonymous"
                        />
                    </div>
                    <span className="font-semibold text-xs text-slate-700 dark:text-slate-205 select-all truncate max-w-32">{row.imageName}</span>
                </div>
            )
        },
        {
            key: 'datasetName',
            header: 'Dataset Scope',
            render: (row) => <span className="text-slate-400 font-semibold text-xs">{row.datasetName}</span>
        },
        {
            key: 'anomalyScore',
            header: 'Anomaly Score',
            render: (row) => {
                const isAnomaly = row.category !== 'normal';
                return (
                    <div className="flex items-center gap-2 font-mono text-xs">
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                            <span className={`w-1.5 h-1.5 rounded-full ${isAnomaly ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                        </span>
                        <span className="font-bold dark:text-slate-200">{row.anomalyScore.toFixed(3)}</span>
                    </div>
                );
            }
        },
        {
            key: 'category',
            header: 'Model Classification',
            render: (row) => {
                const isAnomaly = row.category !== 'normal';
                return (
                    <Badge variant={isAnomaly ? 'danger' : 'success'} className="uppercase">
                        {row.category.replace('_', ' ')}
                    </Badge>
                );
            }
        },
        {
            key: 'actions',
            header: 'Runtime Actions',
            className: 'text-center w-36',
            render: (row) => (
                <div className="flex items-center justify-center gap-1.5">
                    <Button
                        variant="secondary"
                        size="sm"
                        className="py-1 px-1.5 hover:text-primary-600 border-none"
                        onClick={() => handleViewReport(row.id)}
                        title="View Compliance Certificate"
                    >
                        <Eye size={15} />
                    </Button>

                    <Button
                        variant="secondary"
                        size="sm"
                        className="py-1 px-1.5 hover:text-indigo-600 border-none"
                        onClick={(e) => handleReRun(row, e)}
                        title="Re-run ML Inspection"
                    >
                        <RefreshCw size={15} />
                    </Button>

                    <Button
                        variant="secondary"
                        size="sm"
                        className="py-1 px-1.5 hover:text-rose-600 border-none"
                        onClick={(e) => handleDelete(row.id, e)}
                        title="Purge Record Log"
                    >
                        <Trash2 size={15} />
                    </Button>
                </div>
            )
        }
    ];

    return (
        <div className="space-y-6 font-sans">
            <SectionTitle
                title="Detection History Logs"
                subtitle="Sort, search and re-execute historical machine vision records."
                badge={`${history.length} Runs`}
            />

            {/* FILTER SEARCH WRAPPER */}
            <Card>
                <div className="flex flex-col sm:flex-row items-center gap-4 justify-between">
                    {/* Query input */}
                    <div className="relative w-full sm:max-w-md">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><Search size={18} /></span>
                        <input
                            type="text"
                            placeholder="Search by file, classification or dataset..."
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-205 dark:border-slate-800 bg-slate-50 dark:bg-[#08152e] text-slate-800 dark:text-slate-105 placeholder-slate-400 focus:outline-none"
                        />
                    </div>

                    {/* Sorters toggle group */}
                    <div className="flex gap-2.5 w-full sm:w-auto overflow-x-auto text-[11px] font-bold text-slate-500 pb-1 sm:pb-0">
                        <button
                            onClick={() => handleSort('timestamp')}
                            className={`flex items-center gap-1.5 px-3 py-2 border rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/80 shrink-0 ${sortField === 'timestamp'
                                    ? 'border-primary-500 bg-primary-50/10 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400'
                                    : 'border-slate-200 dark:border-slate-800'
                                }`}
                        >
                            Date {sortField === 'timestamp' && <ArrowUpDown size={12} />}
                        </button>
                        <button
                            onClick={() => handleSort('anomalyScore')}
                            className={`flex items-center gap-1.5 px-3 py-2 border rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/80 shrink-0 ${sortField === 'anomalyScore'
                                    ? 'border-primary-505 bg-primary-50/10 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400'
                                    : 'border-slate-202 dark:border-slate-800'
                                }`}
                        >
                            Severity Score {sortField === 'anomalyScore' && <ArrowUpDown size={12} />}
                        </button>
                        <button
                            onClick={() => handleSort('inferenceTime')}
                            className={`flex items-center gap-1.5 px-3 py-2 border rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/80 shrink-0 ${sortField === 'inferenceTime'
                                    ? 'border-primary-500 bg-primary-50/10 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400'
                                    : 'border-slate-200 dark:border-slate-800'
                                }`}
                        >
                            Latency Speed {sortField === 'inferenceTime' && <ArrowUpDown size={12} />}
                        </button>
                    </div>
                </div>
            </Card>

            {/* CORE LOGS TABLE */}
            <Table
                columns={columns}
                data={paginatedData}
                emptyMessage="No historical inspection logs logged."
            />

            {/* PAGINATION PANEL */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between px-2 pt-2 text-xs font-semibold text-slate-500">
                    <span>
                        Page {currentPage} of {totalPages} ({searchedData.length} records)
                    </span>

                    <div className="flex items-center gap-1.5">
                        <Button
                            variant="secondary"
                            size="sm"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            icon={ChevronLeft}
                        />
                        <Button
                            variant="secondary"
                            size="sm"
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            icon={ChevronRight}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default History;
