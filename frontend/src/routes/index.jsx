import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

// Pages
import Dashboard from '../pages/Dashboard/Dashboard';
import Detection from '../pages/Detection/Detection';
import Reports from '../pages/Reports/Reports';
import History from '../pages/History/History';
import Datasets from '../pages/Datasets/Datasets';
import Settings from '../pages/Settings/Settings';
import Admin from '../pages/Admin/Admin';
import Login from '../pages/Login/Login';
import NotFound from '../pages/NotFound/NotFound';

// Layout
import ProtectedLayout from '../components/layout/ProtectedLayout';

const AppRoutes = () => {
    const { user } = useAuth();

    return (
        <Routes>
            {/* Public Route */}
            <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />

            {/* Protected Routes */}
            <Route path="/" element={<ProtectedLayout />}>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="detection" element={<Detection />} />
                <Route path="reports" element={<Reports />} />
                <Route path="history" element={<History />} />
                <Route path="datasets" element={<Datasets />} />
                <Route path="settings" element={<Settings />} />

                {/* Admin Route - Role Guard */}
                <Route
                    path="admin"
                    element={
                        user && user.role === 'Admin' ? (
                            <Admin />
                        ) : (
                            <Navigate to="/dashboard" replace />
                        )
                    }
                />
            </Route>

            {/* 404 Route */}
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
};

export default AppRoutes;
