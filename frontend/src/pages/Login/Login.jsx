import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import { Eye, ShieldCheck, Mail, Lock } from 'lucide-react';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login, loading } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!email || !password) {
            setError('Please fill in all credentials.');
            return;
        }

        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.message || 'Authentication failed. Please verify credentials.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#08152E] px-4 font-sans relative overflow-hidden">
            {/* Background Glows */}
            <div className="absolute top-0 -left-4 w-96 h-96 bg-primary-650/20 rounded-full blur-3xl" />
            <div className="absolute bottom-0 -right-4 w-96 h-96 bg-indigo-650/20 rounded-full blur-3xl" />

            {/* Grid Pattern overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

            <Card className="w-full max-w-md bg-white/95 dark:bg-[#0d1b38]/95 backdrop-blur-md border-slate-105 dark:border-slate-800 shadow-soft-lg z-10" padding={false}>
                <div className="p-8 sm:p-10 space-y-6">
                    {/* Cover/Logo */}
                    <div className="flex flex-col items-center justify-center text-center">
                        <div className="bg-primary-600 p-3 rounded-2xl text-white flex items-center justify-center shadow-lg shadow-primary-500/25">
                            <Eye size={28} className="animate-pulse" />
                        </div>
                        <h1 className="mt-4 text-2xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
                            Vision Text AI
                        </h1>
                        <p className="mt-1.5 text-xs text-slate-400 font-semibold tracking-wide uppercase">
                            Anomaly Detection Suite
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {error && (
                            <div className="p-3 text-xs bg-rose-50 dark:bg-rose-950/20 text-rose-500 rounded-xl font-medium border border-rose-100 dark:border-rose-900/30 flex items-center gap-2">
                                <ShieldCheck size={16} className="shrink-0 text-rose-500" />
                                {error}
                            </div>
                        )}

                        <div className="relative">
                            <span className="absolute bottom-3 left-4 text-slate-400 z-10">
                                <Mail size={16} />
                            </span>
                            <Input
                                label="Email Address"
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter email address"
                                required
                                className="pl-6"
                            />
                        </div>

                        <div className="relative">
                            <span className="absolute bottom-3 left-4 text-slate-400 z-10">
                                <Lock size={16} />
                            </span>
                            <Input
                                label="Password"
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter account password"
                                required
                                className="pl-6"
                            />
                        </div>


                        <Button
                            type="submit"
                            variant="gradient"
                            className="w-full py-3"
                            disabled={loading}
                        >
                            {loading ? 'Authenticating...' : 'Sign In to Dashboard'}
                        </Button>
                    </form>
                </div>
            </Card>
        </div>
    );
};

export default Login;
