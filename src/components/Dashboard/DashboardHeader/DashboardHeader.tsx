import { matchPath, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react'

import { useAuth } from '../../../context/AuthContext';
import type { Permission } from '../../../api/auth/auth.types';

import Clock from '../../ui/Clock/Clock';
import DashboardHeaderUser from './DashboardHeaderUser';

import './DashboardHeader.scss';

const pageTitles: Record<string, string> = {
    '/dashboard': 'Overview',
    '/dashboard/profile': 'Profile',
    '/dashboard/profile/general': 'Profile',
    '/dashboard/profile/security': 'Profile',
    '/dashboard/profile/notifications': 'Profile',
    '/dashboard/users': 'Users',
    '/dashboard/users/:id': 'Users',
    '/dashboard/settings': 'Settings',
};

const pagePermissions: Record<string, Permission> = {
    '/dashboard/users': 'users.read',
    '/dashboard/users/:id': 'users.read',
    '/dashboard/settings': 'settings.manage',
};

interface DashboardHeaderProps {
    isMenuOpen: boolean;
    onMenuClick: () => void;
}

export default function DashboardHeader({ isMenuOpen, onMenuClick }: DashboardHeaderProps) {

    const { pathname } = useLocation()

    const { can } = useAuth()

    const path = pathname.replace(/\/+$/, '') || '/'
    const pattern = Object.keys(pageTitles).find((key) => matchPath(key, path))
    const permission = pattern ? pagePermissions[pattern] : undefined
    const title = pattern && (!permission || can(permission)) ? pageTitles[pattern] : 'Page Not Found';

    return (
        <header className='dashboard-header'>
            <button
                type='button'
                className='dashboard-header-menu'
                aria-label='Open menu'
                aria-expanded={isMenuOpen}
                onClick={onMenuClick}
            >
                <Menu size={20} />
            </button>
            <h1 className='dashboard-header-title'>{title}</h1>
            <Clock className='dashboard-header-clock' />
            <DashboardHeaderUser />
        </header>
    )
}
