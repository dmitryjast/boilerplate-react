import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Settings, User, Users, X, type LucideIcon } from 'lucide-react'
import type { MouseEvent } from 'react';
import { useAuth } from '../../../context/AuthContext';
import type { Permission } from '../../../api/auth/auth.types';

import Logo from '../../Header/Logo';
import DashboardSidebarUser from './DashboardSidebarUser';

import './DashboardSidebar.scss';

interface NavItem {
    label: string;
    link: string;
    icon: LucideIcon;
    end?: boolean;
    badge?: number;
    permission?: Permission;
}

interface NavSection {
    title?: string;
    items: NavItem[];
}

const navSections: NavSection[] = [
    {
        title: 'General',
        items: [
            { label: 'Overview', link: '/dashboard', icon: LayoutDashboard, end: true },
        ],
    },
    {
        title: 'Management',
        items: [
            { label: 'Users', link: '/dashboard/users', icon: Users, permission: 'users.read' },
            { label: 'Settings', link: '/dashboard/settings', icon: Settings, permission: 'settings.manage' },
        ],
    },
    {
        title: 'Account',
        items: [
            { label: 'Profile', link: '/dashboard/profile', icon: User },
        ],
    },
];

interface DashboardSidebarProps {
    onClose: () => void;
}

export default function DashboardSidebar({ onClose }: DashboardSidebarProps) {

    const { can } = useAuth()

    const visibleSections = navSections
        .map((section) => ({ ...section, items: section.items.filter((item) => !item.permission || can(item.permission)) }))
        .filter((section) => section.items.length > 0)

    const handleNavClick = (e: MouseEvent) => {
        if((e.target as HTMLElement).closest('a')) onClose()
    }

    return (
        <aside className='dashboard-sidebar'>
            <div className='dashboard-sidebar-logo'>
                <Logo />
                <button
                    type='button'
                    className='dashboard-sidebar-close'
                    aria-label='Close menu'
                    onClick={onClose}
                >
                    <X size={20} />
                </button>
            </div>
            <nav className='dashboard-sidebar-nav' onClick={handleNavClick}>
                {visibleSections.map((section, index) => (
                    <div className='nav-section' key={section.title ?? index}>
                        {section.title && (
                            <span className='nav-section-title'>{section.title}</span>
                        )}
                        <ul>
                            {section.items.map(({ label, link, icon: Icon, end, badge }) => (
                                <li key={link}>
                                    <NavLink to={link} end={end}>
                                        <Icon size={18} />
                                        <span className='nav-label'>{label}</span>
                                        {!!badge && (
                                            <span className='nav-badge'>{badge > 99 ? '99+' : badge}</span>
                                        )}
                                    </NavLink>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </nav>
            <DashboardSidebarUser />
        </aside>
    )
}
