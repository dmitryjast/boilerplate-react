import type { ReactNode } from 'react';

import './Badge.scss';

interface BadgeProps {
    children: ReactNode;
    variant?: 'neutral' | 'accent' | 'success' | 'error';
    icon?: ReactNode;
    className?: string;
}

export default function Badge({ children, variant = 'neutral', icon, className }: BadgeProps) {

    return (
        <span className={`badge badge-${variant} ${className ?? ''}`}>
            {icon}
            {children}
        </span>
    )
}
