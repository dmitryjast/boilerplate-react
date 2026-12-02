import type { ReactNode } from 'react';

import './DashboardContentColumns.scss';

interface ColumnProps {
    children: ReactNode;
    className?: string;
}

function Main({ children, className }: ColumnProps) {

    return (
        <div className={`dashboard-content-main ${className ?? ''}`}>
            {children}
        </div>
    )
}

function Aside({ children, className }: ColumnProps) {

    return (
        <aside className={`dashboard-content-aside ${className ?? ''}`}>
            {children}
        </aside>
    )
}

export default function DashboardContentColumns({ children, className }: ColumnProps) {

    return (
        <div className={`dashboard-content-columns ${className ?? ''}`}>
            {children}
        </div>
    )
}

DashboardContentColumns.Main = Main
DashboardContentColumns.Aside = Aside
