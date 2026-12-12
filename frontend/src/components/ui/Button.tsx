import type { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'subtle' | 'danger';
}

export default function Button({
    children,
    className = '',
    type = 'button',
    variant = 'primary',
    ...buttonProps
}: ButtonProps) {
    return (
        <button
            {...buttonProps}
            type={type}
            className={`ui-button ui-button--${variant} ${className}`.trim()}
        >
            {children}
        </button>
    );
}
