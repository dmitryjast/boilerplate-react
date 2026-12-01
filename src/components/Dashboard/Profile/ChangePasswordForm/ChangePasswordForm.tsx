import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { authApi } from '../../../../api/auth/auth.api';
import { useAuth } from '../../../../context/AuthContext';
import { changePasswordSchema, type ChangePasswordFormData } from '../../../../schemas/changePassword.schema';

import ContentBlock from '../../../ui/ContentBlock/ContentBlock';
import Input from '../../../ui/Input/Input';
import CheckBox from '../../../ui/CheckBox/CheckBox';
import Button from '../../../ui/Button/Button';

import './ChangePasswordForm.scss';

const defaultValues: ChangePasswordFormData = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    logoutOtherDevices: true,
}

export default function ChangePasswordForm() {

    const { refreshUser } = useAuth()
    const [saved, setSaved] = useState(false)
    const [serverError, setServerError] = useState<string | null>(null)

    const { register, control, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<ChangePasswordFormData>({
        resolver: zodResolver(changePasswordSchema),
        defaultValues,
    })

    const [currentPassword, newPassword, confirmPassword] = useWatch({ control, name: ['currentPassword', 'newPassword', 'confirmPassword'] })
    const isFilled = !!currentPassword && !!newPassword && !!confirmPassword

    const onSubmit = async (data: ChangePasswordFormData) => {
        setSaved(false)
        setServerError(null)
        try {
            await authApi.changePassword({
                currentPassword: data.currentPassword,
                newPassword: data.newPassword,
                logoutOtherDevices: data.logoutOtherDevices,
            })
            reset(defaultValues)
            setSaved(true)
            await refreshUser()
        } catch (error) {
            const status = isAxiosError(error) ? error.response?.status : undefined
            const message = isAxiosError(error) ? error.response?.data?.message : undefined

            if(status === 400 && typeof message === 'string' && message.toLowerCase().includes('current password')) {
                setError('currentPassword', { message: 'Current password is incorrect.' })
            } else if(status === 400 && typeof message === 'string') {
                setError('newPassword', { message })
            } else if(status === 429) {
                setServerError('Too many attempts. Please try again later.')
            } else {
                setServerError('Something went wrong. Please try again.')
            }
        }
    }

    return (
        <form className='change-password-form' onSubmit={handleSubmit(onSubmit)}>
            <ContentBlock
                title='Change password'
                description='Use at least 8 characters. You will stay signed in on this device.'
                footer={
                    <>
                        {serverError && <p className='form-message error'>{serverError}</p>}
                        {saved && !isFilled && !serverError && <p className='form-message success'>Password updated</p>}
                        <Button type='submit' disabled={!isFilled || isSubmitting}>
                            {isSubmitting ? 'Updating...' : 'Update password'}
                        </Button>
                    </>
                }
            >
                <div className='change-password-fields'>
                    <Input
                        id='change-password-current'
                        label='Current password'
                        type='password'
                        autoComplete='current-password'
                        errorMessage={errors.currentPassword?.message}
                        {...register('currentPassword')}
                    />
                    <Input
                        id='change-password-new'
                        label='New password'
                        type='password'
                        autoComplete='new-password'
                        errorMessage={errors.newPassword?.message}
                        {...register('newPassword')}
                    />
                    <Input
                        id='change-password-confirm'
                        label='Confirm new password'
                        type='password'
                        autoComplete='new-password'
                        errorMessage={errors.confirmPassword?.message}
                        {...register('confirmPassword')}
                    />
                    <CheckBox
                        label='Log out of all other devices'
                        {...register('logoutOtherDevices')}
                    />
                </div>
            </ContentBlock>
        </form>
    )
}
