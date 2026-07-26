import React from 'react';

const SectionTitle = ({
    title,
    subtitle,
    badge,
    actions,
    className = ''
}) => {
    return (
        <div className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 font-sans ${className}`}>
            <div>
                <div className="flex items-center gap-2.5">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
                        {title}
                    </h2>
                    {badge && (
                        <span className="bg-primary-50 dark:bg-primary-950/30 text-primary-600 dark:text-primary-400 text-xs font-semibold px-2 py-0.5 rounded-full shrink-0">
                            {badge}
                        </span>
                    )}
                </div>
                {subtitle && (
                    <p className="text-slate-400 dark:text-slate-400 text-xs mt-1 font-medium">
                        {subtitle}
                    </p>
                )}
            </div>
            {actions && (
                <div className="flex items-center gap-2 shrink-0">
                    {actions}
                </div>
            )}
        </div>
    );
};

export default SectionTitle;
