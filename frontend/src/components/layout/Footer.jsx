import React from 'react';

const Footer = () => {
    const year = new Date().getFullYear();
    return (
        <footer className="py-4 px-6 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-400 dark:text-slate-500 font-sans transition-colors duration-300">
            <p>&copy; {year} Vision Text AI. All rights reserved. Industrial Anomaly Detection Suite.</p>
        </footer>
    );
};

export default Footer;
