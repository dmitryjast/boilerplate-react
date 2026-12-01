import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { CircleCheck, CircleAlert, MailCheck } from 'lucide-react'
import { useAuth } from '../../../../context/AuthContext';
import { usersApi } from '../../../../api/users/users.api';
import { emailChangeSchema, type EmailChangeFormData } from '../../../../schemas/emailChange.schema';

import ContentBlock from '../../../ui/ContentBlock/ContentBlock';
import Input from '../../../ui/Input/Input';
import Button from '../../../ui/Button/Button';
import Badge from '../../../ui/Badge/Badge';

import './ProfileEmail.scss';

export default function ProfileEmail() {

    const { user, refreshUser } = useAuth()
    const [serverError, setServerError] = useState<string | null>(null)
    const [cancelling, setCancelling] = useState(false)

    const values = useMemo(() => ({
        newEmail: user?.email ?? '',
        currentPassword: '',
    }), [user])

    const { register, control, handleSubmit, setValue, setError, setFocus, formState: { errors, isSubmitting } } = useForm<EmailChangeFormData>({
        resolver: zodResolver(emailChangeSchema),
        values,
    })

    const newEmail = useWatch({ control, name: 'newEmail' }) ?? ''
    const isChanged = newEmail.trim().toLowerCase() !== (user?.email ?? '').toLowerCase()

    const onSubmit = async (data: EmailChangeFormData) => {
        setServerError(null)
        try {
            await usersApi.requestEmailChange(data)
            await refreshUser()
        } catch (error) {
            const status = isAxiosError(error) ? error.response?.status : undefined
            const message = isAxiosError(error) ? error.response?.data?.message : undefined

            if(status === 400 && typeof message === 'string' && message.toLowerCase().includes('password')) {
                setError('currentPassword', { message: 'Current password is incorrect.' })
            } else if(status === 400 && typeof message === 'string') {
                setError('newEmail', { message })
            } else if(status === 409) {
                setError('newEmail', { message: 'This email is already in use.' })
            } else if(status === 429) {
                setServerError('Too many attempts. Please try again later.')
            } else {
                setServerError('Something went wrong. Please try again.')
            }
        }
    }

    const handleResend = () => {
        if(!user?.pendingEmail) return
        setValue('newEmail', user.pendingEmail)
        setTimeout(() => setFocus('currentPassword'))
    }

    const handleCancel = async () => {
        setServerError(null)
        setCancelling(true)
        try {
            await usersApi.cancelEmailChange()
            await refreshUser()
        } catch {
            setServerError('Could not cancel the change. Please try again.')
        } finally {
            setCancelling(false)
        }
    }

    return (
        <form className='profile-email' onSubmit={handleSubmit(onSubmit)}>
            <ContentBlock
                title='Email'
                description='The email address used to sign in and receive notifications.'
                footer={
                    <>
                        {serverError && <p className='form-message error'>{serverError}</p>}
                        <Button type='submit' disabled={!isChanged || isSubmitting}>
                            {isSubmitting ? 'Sending...' : 'Send confirmation'}
                        </Button>
                    </>
                }
            >
                {user?.pendingEmail && (
                    <div className='profile-email-pending'>
                        <MailCheck size={20} />
                        <div className='pending-text'>
                            <p>Confirmation sent to <strong>{user.pendingEmail}</strong></p>
                            <p>Click the link in that email to confirm the change. The link expires in 1 hour.</p>
                        </div>
                        <div className='pending-actions'>
                            <Button type='button' variant='secondary' onClick={handleResend}>Resend</Button>
                            <Button type='button' variant='secondary' onClick={handleCancel} disabled={cancelling}>
                                {cancelling ? 'Cancelling...' : 'Cancel'}
                            </Button>
                        </div>
                    </div>
                )}
                <div className='profile-email-fields'>
                    <div className='email-field'>
                        <Input
                            id='profile-email'
                            label='Email address'
                            type='email'
                            autoComplete='email'
                            errorMessage={errors.newEmail?.message}
                            {...register('newEmail')}
                        />
                        <div className='email-status'>
                            {user?.verifiedAt
                                ? <Badge variant='success' icon={<CircleCheck size={12} />}>Verified</Badge>
                                : <Badge variant='error' icon={<CircleAlert size={12} />}>Not verified</Badge>
                            }
                        </div>
                    </div>
                    {isChanged && (
                        <Input
                            id='profile-email-password'
                            label='Current password'
                            type='password'
                            autoComplete='current-password'
                            errorMessage={errors.currentPassword?.message}
                            {...register('currentPassword')}
                        />
                    )}
                    {isChanged && (
                        <p className='email-hint'>We'll send a confirmation link to the new address. Your email won't change until you confirm it.</p>
                    )}
                </div>
            </ContentBlock>
        </form>
    )
}
