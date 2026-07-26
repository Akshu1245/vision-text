import React from 'react';

const Card = ({
    children,
    title,
    subtitle,
    actions,
    className = '',
    padding = true
}) => {
    return (
        <div className={`bg-white dark:bg-[#0d1b38] rounded-2xl border border-slate-100 dark:border-slate-800 shadow-soft dark:shadow-none hover:shadow-soft-lg transition-all duration-300 ${className}`}>
            {(title || subtitle || actions) && (
                <div className="px-6 py-4.5 border-b border-slate-100 dark:border-slate-850 flex items-center justify-between gap-4">
                    <div>
                        {title && <h3 className="font-semibold text-slate-800 dark:text-slate-105 text-base">{title}</h3>}
                        {subtitle && <p className="text-slate-400 text-xs mt-0.5">{subtitle}</p>}
                    </div>
                    {actions && <div className="flex items-center gap-2">{actions}</div>}
                </div>
            )}
            <div className={padding ? 'p-6' : ''}>
                {children}
            </div>
        </div>
    );
};

export default Card;
