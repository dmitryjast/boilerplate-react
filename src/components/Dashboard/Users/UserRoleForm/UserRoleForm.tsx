import { useState } from 'react';
import { isAxiosError } from 'axios';
import { useAuth } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';
import { usersApi } from '../../../../api/users/users.api';
import type { AdminUser } from '../../../../api/users/users.types';
import type { UserRole } from '../../../../api/auth/auth.types';

import ContentBlock from '../../../ui/ContentBlock/ContentBlock';
import Select from '../../../ui/Select/Select';
import Button from '../../../ui/Button/Button';

import './UserRoleForm.scss';

const ROLES: { label: string; value: UserRole }[] = [
    { label: 'User', value: 'user' },
    { label: 'Moderator', value: 'moderator' },
    { label: 'Admin', value: 'admin' },
];

interface UserRoleFormProps {
    user: AdminUser;
    onSaved: (user: AdminUser) => void;
}

export default function UserRoleForm({ user, onSaved }: UserRoleFormProps) {

    const { user: currentUser, can } = useAuth()
    const toast = useToast()
    const [role, setRole] = useState<UserRole>(user.userRole)
    const [saving, setSaving] = useState(false)

    const isSelf = currentUser?.id === user.id
    const canChange = can('users.role') && !isSelf

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        try {
            const response = await usersApi.changeUserRole(user.id, role)
            onSaved(response.data)
            toast('Role updated')
        } catch (error) {
            const status = isAxiosError(error) ? error.response?.status : undefined
            const message = isAxiosError(error) ? error.response?.data?.message : undefined

            if(status === 403 && typeof message === 'string') {
                toast(message, 'error')
            } else if(status === 429) {
                toast('Too many attempts. Please try again later.', 'error')
            } else {
                toast('Something went wrong. Please try again.', 'error')
            }
            setRole(user.userRole)
        } finally {
            setSaving(false)
        }
    }

    return (
        <form className='user-role-form' onSubmit={handleSubmit}>
            <ContentBlock
                title='Role'
                description='Controls what this user can access.'
                footer={canChange && (
                    <Button type='submit' disabled={role === user.userRole || saving}>
                        {saving ? 'Saving...' : 'Update role'}
                    </Button>
                )}
            >
                <div className='user-role-fields'>
                    <Select
                        id='user-role'
                        label='Role'
                        items={ROLES}
                        value={role}
                        disabled={!canChange || saving}
                        onChange={(e) => setRole(e.target.value as UserRole)}
                    />
                    {isSelf && (
                        <p className='user-role-note'>You can't change your own role.</p>
                    )}
                </div>
            </ContentBlock>
        </form>
    )
}
