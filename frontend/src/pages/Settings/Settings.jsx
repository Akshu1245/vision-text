import React, { useContext, useState } from 'react';
import { DetectionContext } from '../../context/DetectionContext';
import { ThemeContext } from '../../context/ThemeContext';
import useAuth from '../../hooks/useAuth';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import SectionTitle from '../../components/common/SectionTitle';
import Badge from '../../components/common/Badge';
import {
    Settings as SettingsIcon, Shield, Server, Bell, User,
    Moon, Sun, CheckCircle, RefreshCw, AlertTriangle
} from 'lucide-react';

const Settings = () => {
    const { user } = useAuth();
    const { theme, toggleTheme } = useContext(ThemeContext);
    const {
        apiUrl, setApiUrl,
        mlServerUrl, setMlServerUrl
    } = useContext(DetectionContext);

    // Profile forms
    const [profileName, setProfileName] = useState(user?.name || 'Ramya S.');
    const [profileEmail, setProfileEmail] = useState(user?.email || 'admin@visiontext.ai');

    // URL form states
    const [tempApiUrl, setTempApiUrl] = useState(apiUrl);
    const [tempMlUrl, setTempMlUrl] = useState(mlServerUrl);

    // Connection details checking
    const [pingStatus, setPingStatus] = useState('idle'); // idle, testing, success, error
    const [successMsg, setSuccessMsg] = useState('');

    // Toggles
    const [notifyDefects, setNotifyDefects] = useState(true);
    const [notifyServers, setNotifyServers] = useState(false);

    const handleSaveEndpoints = (e) => {
        e.preventDefault();
        setApiUrl(tempApiUrl);
        setMlServerUrl(tempMlUrl);
        setSuccessMsg('ML connection endpoints configured successfully.');
        setTimeout(() => setSuccessMsg(''), 3000);
    };

    const handleTestConnection = () => {
        setPingStatus('testing');
        setTimeout(() => {
            // Simulate endpoint testing
            setPingStatus('success');
        }, 1200);
    };

    return (
        <div className="space-y-6 font-sans">
            <SectionTitle
                title="System Settings"
                subtitle="Manage user profiles, interface themes, and FastAPI neural connection endpoints."
            />

            {successMsg && (
                <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30 rounded-2xl text-xs font-semibold flex items-center gap-2">
                    <CheckCircle size={16} />
                    {successMsg}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* LEFT COLUMN: Profile & Interface theme */}
                <div className="space-y-6 lg:col-span-2">

                    {/* Card 1: User Profile Settings */}
                    <Card title="User Profile Settings" subtitle="Update account name and email tags">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Input
                                label="Full Name"
                                id="prof_name"
                                value={profileName}
                                onChange={(e) => setProfileName(e.target.value)}
                            />
                            <Input
                                label="Email Address"
                                id="prof_email"
                                type="email"
                                value={profileEmail}
                                onChange={(e) => setProfileEmail(e.target.value)}
                            />
                        </div>
                        <div className="flex justify-end mt-4">
                            <Button variant="secondary" size="sm" onClick={() => {
                                setSuccessMsg('Profile settings updated (mocked).');
                                setTimeout(() => setSuccessMsg(''), 3000);
                            }}>
                                Update Profile
                            </Button>
                        </div>
                    </Card>

                    {/* Card 2: ML Server endpoints */}
                    <Card title="FastAPI ML Server Endpoints" subtitle="Specify locations for ML PyTorch backends">
                        <form onSubmit={handleSaveEndpoints} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Input
                                    label="API Gateway URL"
                                    id="api_gw_url"
                                    value={tempApiUrl}
                                    onChange={(e) => setTempApiUrl(e.target.value)}
                                    placeholder="http://localhost:8000/api"
                                />
                                <Input
                                    label="PyTorch ML Server Host"
                                    id="ml_srv_url"
                                    value={tempMlUrl}
                                    onChange={(e) => setTempMlUrl(e.target.value)}
                                    placeholder="http://localhost:8000/api"
                                />
                            </div>

                            <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-805 pt-4">
                                {/* Ping Tester */}
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        onClick={handleTestConnection}
                                        disabled={pingStatus === 'testing'}
                                        icon={RefreshCw}
                                        className={pingStatus === 'testing' ? 'animate-spin' : ''}
                                    >
                                        Test Host connection
                                    </Button>

                                    {pingStatus === 'success' && (
                                        <Badge variant="success">Ping OK (14ms)</Badge>
                                    )}
                                    {pingStatus === 'error' && (
                                        <Badge variant="danger">Refused Connection</Badge>
                                    )}
                                </div>

                                <Button variant="primary" type="submit" size="sm">
                                    Save Connections
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>

                {/* RIGHT COLUMN: Theme & Notifications */}
                <div className="space-y-6">

                    {/* Card 3: Theme switch */}
                    <Card title="Interface Styling" subtitle="Toggle dark and light theme sheets">
                        <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-[#08152e] border border-slate-100 dark:border-slate-800 rounded-xl">
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Current Theme mode</span>
                            <button
                                onClick={toggleTheme}
                                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white dark:bg-slate-900 border rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 transition-colors shadow-xs"
                            >
                                {theme === 'dark' ? (
                                    <>
                                        <Moon size={14} className="text-blue-500" />
                                        <span>Dark Theme</span>
                                    </>
                                ) : (
                                    <>
                                        <Sun size={14} className="text-amber-500" />
                                        <span>Light Theme</span>
                                    </>
                                )}
                            </button>
                        </div>

                        <p className="text-[10px] text-slate-400 font-semibold leading-relaxed mt-4">
                            Tip: The lighter theme corresponds to standard Roboflow and Azure dashboard blueprints; the dark sheet supports high-contrast terminal environments.
                        </p>
                    </Card>

                    {/* Card 4: Notification config */}
                    <Card title="Alerts & Warn Notifications" subtitle="Receive system status notifications">
                        <div className="space-y-3 font-semibold text-slate-700 dark:text-slate-300">
                            <div className="flex items-center justify-between">
                                <span className="text-xs">Defect Incident Alerts</span>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={notifyDefects}
                                        onChange={() => setNotifyDefects(!notifyDefects)}
                                        className="sr-only peer"
                                    />
                                    <div className="w-8 h-4 bg-slate-200 dark:bg-slate-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-primary-600"></div>
                                </label>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-xs">ML Host Offline Warnings</span>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={notifyServers}
                                        onChange={() => setNotifyServers(!notifyServers)}
                                        className="sr-only peer"
                                    />
                                    <div className="w-8 h-4 bg-slate-200 dark:bg-slate-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-primary-600"></div>
                                </label>
                            </div>
                        </div>
                    </Card>
                </div>

            </div>
        </div>
    );
};

export default Settings;
