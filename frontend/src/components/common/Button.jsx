import React from 'react';

const Button = ({
    children,
    variant = 'primary', // primary, secondary, danger, success, gradient
    size = 'md', // sm, md, lg
    type = 'button',
    onClick,
    disabled = false,
    className = '',
    icon: Icon
}) => {
    const baseStyles = 'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-95 disabled:scale-100 disabled:opacity-50 disabled:cursor-not-allowed';

    const sizeStyles = {
        sm: 'px-3 py-1.5 text-xs gap-1.5',
        md: 'px-4.5 py-2.5 text-sm gap-2',
        lg: 'px-6 py-3.5 text-base gap-2.5'
    };

    const variantStyles = {
        primary: 'bg-primary-600 hover:bg-primary-700 text-white shadow-md shadow-primary-500/20 focus:ring-primary-500',
        secondary: 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 focus:ring-slate-400',
        danger: 'bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-500/20 focus:ring-rose-500',
        success: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-500/20 focus:ring-emerald-500',
        gradient: 'bg-gradient-to-r from-primary-600 to-indigo-650 hover:from-primary-500 hover:to-indigo-600 text-white shadow-lg shadow-primary-500/25 focus:ring-primary-500' // Blue Gradient Buttons
    };

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
        >
            {Icon && <Icon size={size === 'sm' ? 14 : size === 'lg' ? 20 : 17} className="shrink-0" />}
            {children}
        </button>
    );
};

export default Button;
