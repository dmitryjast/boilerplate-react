import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { useAuth } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';
import { usersApi } from '../../../../api/users/users.api';
import type { AdminUser } from '../../../../api/users/users.types';
import { profileSchema, type ProfileFormData } from '../../../../schemas/profile.schema';

import ContentBlock from '../../../ui/ContentBlock/ContentBlock';
import Input from '../../../ui/Input/Input';
import Button from '../../../ui/Button/Button';

import './UserInfoForm.scss';

interface UserInfoFormProps {
    user: AdminUser;
    onSaved: (user: AdminUser) => void;
}

export default function UserInfoForm({ user, onSaved }: UserInfoFormProps) {

    const { can } = useAuth()
    const toast = useToast()
    const canEdit = can('users.update')

    const values = useMemo(() => ({
        name: user.name,
        firstName: user.firstName ?? '',
        lastName: user.lastName ?? '',
    }), [user])

    const { register, handleSubmit, setError, formState: { errors, isSubmitting, isDirty } } = useForm<ProfileFormData>({
        resolver: zodResolver(profileSchema),
        values,
    })

    const onSubmit = async (data: ProfileFormData) => {
        try {
            const response = await usersApi.updateUser(user.id, data)
            onSaved(response.data)
            toast('User saved')
        } catch (error) {
            const status = isAxiosError(error) ? error.response?.status : undefined

            if(status === 409) {
                setError('name', { message: 'This username is already taken.' })
            } else if(status === 403) {
                toast("You don't have permission to do this.", 'error')
            } else if(status === 429) {
                toast('Too many attempts. Please try again later.', 'error')
            } else {
                toast('Something went wrong. Please try again.', 'error')
            }
        }
    }

    return (
        <form className='user-info-form' onSubmit={handleSubmit(onSubmit)}>
            <ContentBlock
                title='Personal information'
                description='Username and name shown across the app.'
                footer={canEdit && (
                    <Button type='submit' disabled={!isDirty || isSubmitting}>
                        {isSubmitting ? 'Saving...' : 'Save changes'}
                    </Button>
                )}
            >
                <div className='user-info-fields'>
                    <Input
                        id='user-name'
                        label='Username'
                        type='text'
                        autoComplete='off'
                        disabled={!canEdit}
                        errorMessage={errors.name?.message}
                        {...register('name')}
                    />
                    <div className='fields-row'>
                        <Input
                            id='user-first-name'
                            label='First name'
                            type='text'
                            autoComplete='off'
                            disabled={!canEdit}
                            errorMessage={errors.firstName?.message}
                            {...register('firstName')}
                        />
                        <Input
                            id='user-last-name'
                            label='Last name'
                            type='text'
                            autoComplete='off'
                            disabled={!canEdit}
                            errorMessage={errors.lastName?.message}
                            {...register('lastName')}
                        />
                    </div>
                </div>
            </ContentBlock>
        </form>
    )
}
