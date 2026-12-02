import { useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { useAuth } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';
import { usersApi } from '../../../../api/users/users.api';
import type { AdminUser } from '../../../../api/users/users.types';

import Input from '../../../ui/Input/Input';
import Button from '../../../ui/Button/Button';

import './UserDangerZone.scss';

interface UserDangerZoneProps {
    user: AdminUser;
    onDeleted: () => void;
}

export default function UserDangerZone({ user, onDeleted }: UserDangerZoneProps) {

    const { user: currentUser } = useAuth()
    const toast = useToast()
    const [isOpen, setIsOpen] = useState(false)
    const [confirmation, setConfirmation] = useState('')
    const [deleting, setDeleting] = useState(false)

    const isSelf = currentUser?.id === user.id
    const canSubmit = confirmation.trim() === user.name

    const handleClose = () => {
        setIsOpen(false)
        setConfirmation('')
    }

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        if(!canSubmit) return
        setDeleting(true)
        try {
            await usersApi.deleteUser(user.id)
            toast('User deleted')
            onDeleted()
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
            setDeleting(false)
        }
    }

    return (
        <form className='user-danger-zone' onSubmit={handleSubmit}>
            <div className='danger-row'>
                <div className='danger-text'>
                    <h3 className='danger-title'>Delete user</h3>
                    <p>Permanently delete this account and all of its data. The user is signed out everywhere and gets an email about it.</p>
                    {isSelf && (
                        <p className='danger-note'>You can't delete your own account here. Use Profile instead.</p>
                    )}
                </div>
                {!isOpen && (
                    <Button
                        type='button'
                        variant='danger'
                        onClick={() => setIsOpen(true)}
                        disabled={isSelf}
                    >
                        Delete user
                    </Button>
                )}
            </div>
            {isOpen && (
                <div className='danger-confirm'>
                    <Input
                        id='delete-user-confirmation'
                        label={`Type ${user.name} to confirm`}
                        type='text'
                        autoComplete='off'
                        placeholder={user.name}
                        value={confirmation}
                        onChange={(e) => setConfirmation(e.target.value)}
                    />
                    <div className='danger-actions'>
                        <Button type='button' variant='secondary' onClick={handleClose} disabled={deleting}>Cancel</Button>
                        <Button type='submit' variant='danger' disabled={!canSubmit || deleting}>
                            {deleting ? 'Deleting...' : 'Delete user'}
                        </Button>
                    </div>
                </div>
            )}
        </form>
    )
}
