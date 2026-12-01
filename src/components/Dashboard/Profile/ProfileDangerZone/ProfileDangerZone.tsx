import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { useAuth } from '../../../../context/AuthContext';
import { usersApi } from '../../../../api/users/users.api';
import { deleteAccountSchema, type DeleteAccountFormData } from '../../../../schemas/deleteAccount.schema';

import Input from '../../../ui/Input/Input';
import Button from '../../../ui/Button/Button';

import './ProfileDangerZone.scss';

export default function ProfileDangerZone() {

    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [isOpen, setIsOpen] = useState(false)
    const [serverError, setServerError] = useState<string | null>(null)

    const isAdmin = user?.userRole === 'admin'

    const { register, control, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<DeleteAccountFormData>({
        resolver: zodResolver(deleteAccountSchema),
        defaultValues: { currentPassword: '', confirmation: '' },
    })

    const [currentPassword, confirmation] = useWatch({ control, name: ['currentPassword', 'confirmation'] })
    const canSubmit = !!currentPassword && confirmation === 'DELETE'

    const handleClose = () => {
        setIsOpen(false)
        setServerError(null)
        reset()
    }

    const onSubmit = async (data: DeleteAccountFormData) => {
        setServerError(null)
        try {
            await usersApi.deleteMe({ currentPassword: data.currentPassword })
            navigate('/', { replace: true })
            logout()
        } catch (error) {
            const status = isAxiosError(error) ? error.response?.status : undefined

            if(status === 400) {
                setError('currentPassword', { message: 'Current password is incorrect.' })
            } else if(status === 403) {
                setServerError("Admin accounts can't be deleted.")
            } else if(status === 429) {
                setServerError('Too many attempts. Please try again later.')
            } else {
                setServerError('Something went wrong. Please try again.')
            }
        }
    }

    return (
        <form className='profile-danger-zone' onSubmit={handleSubmit(onSubmit)}>
            <div className='danger-row'>
                <div className='danger-text'>
                    <h3 className='danger-title'>Delete account</h3>
                    <p>Permanently delete your account and all of its data. You will be signed out on all devices.</p>
                    {isAdmin && (
                        <p className='danger-note'>Admin accounts can't be deleted. Ask another admin to change your role first.</p>
                    )}
                </div>
                {!isOpen && (
                    <Button
                        type='button'
                        variant='danger'
                        onClick={() => setIsOpen(true)}
                        disabled={isAdmin}
                    >
                        Delete account
                    </Button>
                )}
            </div>
            {isOpen && (
                <div className='danger-confirm'>
                    <Input
                        id='delete-account-password'
                        label='Current password'
                        type='password'
                        autoComplete='current-password'
                        errorMessage={errors.currentPassword?.message}
                        {...register('currentPassword')}
                    />
                    <Input
                        id='delete-account-confirmation'
                        label='Type DELETE to confirm'
                        type='text'
                        autoComplete='off'
                        placeholder='DELETE'
                        errorMessage={errors.confirmation?.message}
                        {...register('confirmation')}
                    />
                    {serverError && <p className='error-message'>{serverError}</p>}
                    <div className='danger-actions'>
                        <Button type='button' variant='secondary' onClick={handleClose}>Cancel</Button>
                        <Button type='submit' variant='danger' disabled={!canSubmit || isSubmitting}>
                            {isSubmitting ? 'Deleting...' : 'Delete my account'}
                        </Button>
                    </div>
                </div>
            )}
        </form>
    )
}
