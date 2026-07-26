import React, { useEffect, useState } from 'react';
import { Activity, Trash2, Users } from 'lucide-react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import SectionTitle from '../../components/common/SectionTitle';
import Table from '../../components/common/Table';

const Admin = () => {
    const [users, setUsers] = useState([]);
    const [logs, setLogs] = useState([]);
    const [error, setError] = useState('');
    const load = async () => {
        try {
            const [userResponse, logResponse] = await Promise.all([api.get('/users'), api.get('/admin/logs')]);
            setUsers(userResponse.data); setLogs(logResponse.data.items);
        } catch (err) { setError(err.message); }
    };
    useEffect(() => { load(); }, []);
    const remove = async (id) => { if (!window.confirm('Delete this user account?')) return; await api.delete(`/users/${id}`); await load(); };
    const columns = [
        { key: 'full_name', header: 'User', render: (row) => <div><b>{row.full_name || 'Unnamed user'}</b><div className="text-xs text-slate-400">{row.email}</div></div> },
        { key: 'role', header: 'Role', render: (row) => <Badge variant={row.role === 'Admin' ? 'info' : 'warning'}>{row.role}</Badge> },
        { key: 'is_active', header: 'Status', render: (row) => <Badge variant={row.is_active ? 'success' : 'danger'}>{row.is_active ? 'Active' : 'Inactive'}</Badge> },
        { key: 'actions', header: '', render: (row) => <Button variant="secondary" size="sm" disabled={row.role === 'Admin'} onClick={() => remove(row.id)}><Trash2 size={14} /></Button> },
    ];
    return <div className="space-y-6"><SectionTitle title="Admin Control Center" subtitle="Live users and audit events from the secured API." />
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6"><Card title="Users" subtitle="Authenticated user directory" className="lg:col-span-2" padding={false}><Table columns={columns} data={users} /></Card>
        <Card title="Audit trail" subtitle="Latest server events" padding={false}><div className="divide-y divide-slate-100">{logs.map((log) => <div className="p-4 text-xs" key={log.id}><b>{log.action}</b><p className="text-slate-400 mt-1">{log.timestamp}</p></div>)}{!logs.length && <p className="p-4 text-sm text-slate-400">No audit events yet.</p>}</div></Card></div>
    </div>;
};
export default Admin;
