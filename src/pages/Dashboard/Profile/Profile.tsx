import { Outlet } from 'react-router-dom';
import { UserRound, ShieldCheck, Bell, CreditCard } from 'lucide-react'

import Tabs from '../../../components/ui/Tabs/Tabs';

import './Profile.scss';

const tabs = [
    { label: 'General', to: '/dashboard/profile/general', icon: <UserRound size={16} /> },
    { label: 'Security', to: '/dashboard/profile/security', icon: <ShieldCheck size={16} /> },
    { label: 'Notifications', to: '/dashboard/profile/notifications', icon: <Bell size={16} /> },
    { label: 'Billing', to: '/dashboard/profile/billing', icon: <CreditCard size={16} /> },
];

export default function Profile() {

    return (
        <div className='section-profile'>
            <Tabs items={tabs} />
            <Outlet />
        </div>
    )
}
