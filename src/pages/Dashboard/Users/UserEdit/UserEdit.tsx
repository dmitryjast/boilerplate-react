import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { ArrowLeft } from 'lucide-react';
import { usersApi } from '../../../../api/users/users.api';
import { useAuth } from '../../../../context/AuthContext';
import type { AdminUser } from '../../../../api/users/users.types';

import DashboardContentColumns from '../../../../components/Dashboard/DashboardContentColumns/DashboardContentColumns';
import UserInfoForm from '../../../../components/Dashboard/Users/UserInfoForm/UserInfoForm';
import UserRoleForm from '../../../../components/Dashboard/Users/UserRoleForm/UserRoleForm';
import UserDetails from '../../../../components/Dashboard/Users/UserDetails/UserDetails';
import UserDangerZone from '../../../../components/Dashboard/Users/UserDangerZone/UserDangerZone';
import ContentBlock from '../../../../components/ui/ContentBlock/ContentBlock';
import Skeleton from '../../../../components/ui/Skeleton/Skeleton';

import { SITE_NAME } from '../../../../data/constants';

import './UserEdit.scss';

export default function UserEdit() {

    const { id } = useParams()
    const location = useLocation()
    const navigate = useNavigate()
    const { user: currentUser, can, refreshUser } = useAuth()
    const userId = Number(id)
    const isValidId = Number.isInteger(userId) && userId > 0
    const backTo = `/dashboard/users${(location.state as { from?: string } | null)?.from ?? ''}`

    const [user, setUser] = useState<AdminUser | null>(null)
    const [status, setStatus] = useState<'loading' | 'ready' | 'not-found' | 'error'>(isValidId ? 'loading' : 'not-found')

    useEffect(() => {
        if(!isValidId) return
        let cancelled = false

        const loadUser = async () => {
            try {
                const response = await usersApi.getUser(userId)
                if(cancelled) return
                setUser(response.data)
                setStatus('ready')
            } catch (error) {
                if(cancelled) return
                const code = isAxiosError(error) ? error.response?.status : undefined
                setStatus(code === 404 || code === 400 ? 'not-found' : 'error')
            }
        }

        loadUser()
        return () => { cancelled = true }
    }, [userId, isValidId])

    const handleUserChange = (updated: AdminUser) => {
        setUser(updated)
        if(updated.id === currentUser?.id) refreshUser()
    }

    const fullName = user ? [user.firstName, user.lastName].filter(Boolean).join(' ') || user.name : ''
    const title = user ? `${fullName} · Users` : 'Users'

    return (
        <>
            <title>{`${title} | ${SITE_NAME}`}</title>
            <div className='section-user-edit'>
                <Link to={backTo} className='user-edit-back'>
                    <ArrowLeft size={16} />
                    <span>Back to users</span>
                </Link>
                {status === 'loading' && (
                    <DashboardContentColumns>
                        <DashboardContentColumns.Main>
                            {[3, 1].map((fields, index) => (
                                <ContentBlock key={index} className='user-edit-skeleton'>
                                    <Skeleton width={180} height={20} />
                                    <Skeleton width={260} height={14} />
                                    {Array.from({ length: fields }, (_, field) => (
                                        <div key={field} className='skeleton-field'>
                                            <Skeleton width={90} height={14} />
                                            <Skeleton height={46} />
                                        </div>
                                    ))}
                                </ContentBlock>
                            ))}
                        </DashboardContentColumns.Main>
                        <DashboardContentColumns.Aside>
                            <ContentBlock className='user-edit-skeleton'>
                                <div className='skeleton-summary'>
                                    <Skeleton width={48} height={48} radius='50%' />
                                    <div className='skeleton-summary-text'>
                                        <Skeleton width={140} height={16} />
                                        <Skeleton width={180} height={12} />
                                    </div>
                                </div>
                                {Array.from({ length: 5 }, (_, row) => (
                                    <div key={row} className='skeleton-row'>
                                        <Skeleton width={90} height={14} />
                                        <Skeleton width={80} height={14} />
                                    </div>
                                ))}
                            </ContentBlock>
                        </DashboardContentColumns.Aside>
                    </DashboardContentColumns>
                )}
                {status === 'not-found' && <p className='user-edit-status'>User not found.</p>}
                {status === 'error' && <p className='user-edit-status'>Could not load the user. Please reload the page.</p>}
                {status === 'ready' && user && (
                    <DashboardContentColumns>
                        <DashboardContentColumns.Main>
                            <UserInfoForm user={user} onSaved={handleUserChange} />
                            <UserRoleForm key={user.userRole} user={user} onSaved={handleUserChange} />
                            {can('users.delete') && (
                                <UserDangerZone user={user} onDeleted={() => navigate(backTo, { replace: true })} />
                            )}
                        </DashboardContentColumns.Main>
                        <DashboardContentColumns.Aside>
                            <UserDetails user={user} onVerificationChange={handleUserChange} />
                        </DashboardContentColumns.Aside>
                    </DashboardContentColumns>
                )}
            </div>
        </>
    )
}
