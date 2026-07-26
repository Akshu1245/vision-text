import React, { createContext, useState } from 'react';
import api from '../services/api';
import { SYSTEM_ROLE_PERMISSIONS } from '../constants';

export const AuthContext = createContext();
const storageKey = 'visiontext_user';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem(storageKey) || 'null'));
    const [loading, setLoading] = useState(false);

    const persist = ({ access_token, refresh_token, user: account }) => {
        const normalized = { ...account, name: account.full_name || account.email };
        localStorage.setItem('visiontext_access_token', access_token);
        localStorage.setItem('visiontext_refresh_token', refresh_token);
        localStorage.setItem(storageKey, JSON.stringify(normalized));
        setUser(normalized);
        return normalized;
    };

    const login = async (email, password) => {
        setLoading(true);
        try {
            const { data } = await api.post('/auth/login', { email, password });
            return persist(data);
        } finally { setLoading(false); }
    };
    const logout = () => {
        ['visiontext_access_token', 'visiontext_refresh_token', storageKey].forEach((key) => localStorage.removeItem(key));
        setUser(null);
    };
    const hasPermission = (permission) => Boolean(user && (SYSTEM_ROLE_PERMISSIONS[user.role] || []).includes(permission));
    return <AuthContext.Provider value={{ user, login, logout, hasPermission, loading }}>{children}</AuthContext.Provider>;
};
