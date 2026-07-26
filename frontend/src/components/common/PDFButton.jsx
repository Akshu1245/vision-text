import React from 'react';
import { FileDown } from 'lucide-react';
import Button from './Button';

const PDFButton = ({
    onClick,
    disabled = false,
    loading = false,
    variant = 'secondary',
    label = 'Generate PDF Report'
}) => {
    const handlePrint = () => {
        if (onClick) {
            onClick();
            return;
        }
        // Standard Print behavior to fallback
        window.print();
    };

    return (
        <Button
            variant={variant}
            onClick={handlePrint}
            disabled={disabled || loading}
            icon={FileDown}
            className="noprint" // Use class to avoid rendering this button inside the printed report page!
        >
            {loading ? 'Compiling PDF...' : label}
        </Button>
    );
};

export default PDFButton;
