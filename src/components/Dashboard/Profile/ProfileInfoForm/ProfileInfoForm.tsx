import { useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { useAuth } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';
import { usersApi } from '../../../../api/users/users.api';
import { profileSchema, type ProfileFormData } from '../../../../schemas/profile.schema';

import ContentBlock from '../../../ui/ContentBlock/ContentBlock';
import Input from '../../../ui/Input/Input';
import Button from '../../../ui/Button/Button';
import ProfilePicture from '../ProfilePicture/ProfilePicture';

import './ProfileInfoForm.scss';

export default function ProfileInfoForm() {

    const { user, refreshUser } = useAuth()
    const toast = useToast()

    const values = useMemo(() => ({
        name: user?.name ?? '',
        firstName: user?.firstName ?? '',
        lastName: user?.lastName ?? '',
    }), [user])

    const { register, control, handleSubmit, setError, formState: { errors, isSubmitting, isDirty } } = useForm<ProfileFormData>({
        resolver: zodResolver(profileSchema),
        values,
    })

    const [name, firstName, lastName] = useWatch({ control, name: ['name', 'firstName', 'lastName'] })
    const displayName = [firstName, lastName].map((part) => part?.trim()).filter(Boolean).join(' ') || name

    const onSubmit = async (data: ProfileFormData) => {
        try {
            await usersApi.updateMe(data)
            await refreshUser()
            toast('Profile saved')
        } catch (error) {
            if(isAxiosError(error) && error.response?.status === 409) {
                setError('name', { message: 'This username is already taken.' })
            } else if(isAxiosError(error) && error.response?.status === 429) {
                toast('Too many attempts. Please try again later.', 'error')
            } else {
                toast('Something went wrong. Please try again.', 'error')
            }
        }
    }

    return (
        <form className='profile-info-form' onSubmit={handleSubmit(onSubmit)}>
            <ContentBlock
                title='Personal information'
                description='Update your username and name.'
                footer={
                    <Button type='submit' disabled={!isDirty || isSubmitting}>
                        {isSubmitting ? 'Saving...' : 'Save changes'}
                    </Button>
                }
            >
                <ProfilePicture displayName={displayName} />
                <div className='profile-info-fields'>
                    <Input
                        id='profile-name'
                        label='Username'
                        type='text'
                        autoComplete='username'
                        errorMessage={errors.name?.message}
                        {...register('name')}
                    />
                    <div className='fields-row'>
                        <Input
                            id='profile-first-name'
                            label='First name'
                            type='text'
                            autoComplete='given-name'
                            errorMessage={errors.firstName?.message}
                            {...register('firstName')}
                        />
                        <Input
                            id='profile-last-name'
                            label='Last name'
                            type='text'
                            autoComplete='family-name'
                            errorMessage={errors.lastName?.message}
                            {...register('lastName')}
                        />
                    </div>
                </div>
            </ContentBlock>
        </form>
    )
}
