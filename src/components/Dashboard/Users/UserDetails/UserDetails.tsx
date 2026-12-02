import { useState } from 'react';
import { isAxiosError } from 'axios';
import { CircleCheck, CircleAlert } from 'lucide-react';
import { useAuth } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';
import { usersApi } from '../../../../api/users/users.api';
import type { AdminUser } from '../../../../api/users/users.types';

import ContentBlock from '../../../ui/ContentBlock/ContentBlock';
import Avatar from '../../../ui/Avatar/Avatar';
import Badge from '../../../ui/Badge/Badge';
import Button from '../../../ui/Button/Button';

import './UserDetails.scss';

const formatDate = (value: string, withTime = false) => new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...(withTime && { hour: 'numeric', minute: '2-digit' }),
})

interface UserDetailsProps {
    user: AdminUser;
    onVerificationChange: (user: AdminUser) => void;
}

export default function UserDetails({ user, onVerificationChange }: UserDetailsProps) {

    const { can } = useAuth()
    const toast = useToast()
    const [updating, setUpdating] = useState(false)
    const isVerified = !!user.verifiedAt

    const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ')

    const handleVerification = async () => {
        setUpdating(true)
        try {
            const response = isVerified
                ? await usersApi.unverifyUser(user.id)
                : await usersApi.verifyUser(user.id)
            onVerificationChange(response.data)
            toast(isVerified ? 'Email marked as unverified' : 'Email marked as verified')
        } catch (error) {
            if(isAxiosError(error) && error.response?.status === 403) {
                toast("You don't have permission to do this.", 'error')
            } else {
                toast('Something went wrong. Please try again.', 'error')
            }
        } finally {
            setUpdating(false)
        }
    }

    return (
        <ContentBlock className='user-details' title='Account details'>
            <div className='user-details-summary'>
                <Avatar name={user.name} src={user.userPicture} size={48} />
                <div className='summary-text'>
                    <span className='summary-name'>{fullName || user.name}</span>
                    <span className='summary-email'>{user.email}</span>
                </div>
            </div>
            <dl className='user-details-list'>
                <div className='details-row'>
                    <dt>Role</dt>
                    <dd><Badge variant='accent' className='details-role'>{user.userRole}</Badge></dd>
                </div>
                <div className='details-row'>
                    <dt>Email</dt>
                    <dd>
                        {user.verifiedAt
                            ? <Badge variant='success' icon={<CircleCheck size={12} />}>Verified</Badge>
                            : <Badge variant='error' icon={<CircleAlert size={12} />}>Not verified</Badge>
                        }
                    </dd>
                </div>
                {user.verifiedAt && (
                    <div className='details-row'>
                        <dt>Email verified</dt>
                        <dd>{formatDate(user.verifiedAt)}</dd>
                    </div>
                )}
                <div className='details-row'>
                    <dt>Member since</dt>
                    <dd>{formatDate(user.createdAt)}</dd>
                </div>
                <div className='details-row'>
                    <dt>Last updated</dt>
                    <dd>{formatDate(user.updatedAt, true)}</dd>
                </div>
                <div className='details-row'>
                    <dt>User ID</dt>
                    <dd className='details-id'>{user.id}</dd>
                </div>
            </dl>
            {can('users.support') && (
                <div className='user-details-verify'>
                    <Button type='button' variant='secondary' onClick={handleVerification} disabled={updating}>
                        {updating ? 'Saving...' : isVerified ? 'Mark email as unverified' : 'Mark email as verified'}
                    </Button>
                    <p>
                        {isVerified
                            ? 'The user will be asked to verify the email again.'
                            : 'Use only if you confirmed the address another way.'}
                    </p>
                </div>
            )}
        </ContentBlock>
    )
}
