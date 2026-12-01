import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { useAuth } from '../../../../context/AuthContext';
import { usersApi } from '../../../../api/users/users.api';
import { profileSchema, type ProfileFormData } from '../../../../schemas/profile.schema';

import ContentBlock from '../../../ui/ContentBlock/ContentBlock';
import Input from '../../../ui/Input/Input';
import Button from '../../../ui/Button/Button';
import Avatar from '../../../ui/Avatar/Avatar';

import './ProfileInfoForm.scss';

export default function ProfileInfoForm() {

    const { user, refreshUser } = useAuth()
    const [saved, setSaved] = useState(false)
    const [serverError, setServerError] = useState<string | null>(null)

    const values = useMemo(() => ({
        name: user?.name ?? '',
        firstName: user?.firstName ?? '',
        lastName: user?.lastName ?? '',
    }), [user])

    const { register, handleSubmit, formState: { errors, isSubmitting, isDirty } } = useForm<ProfileFormData>({
        resolver: zodResolver(profileSchema),
        values,
    })

    const onSubmit = async (data: ProfileFormData) => {
        setSaved(false)
        setServerError(null)
        try {
            await usersApi.updateMe(data)
            await refreshUser()
            setSaved(true)
        } catch (error) {
            if(isAxiosError(error) && error.response?.status === 409) {
                setServerError('This username is already taken.')
            } else if(isAxiosError(error) && error.response?.status === 429) {
                setServerError('Too many attempts. Please try again later.')
            } else {
                setServerError('Something went wrong. Please try again.')
            }
        }
    }

    return (
        <form className='profile-info-form' onSubmit={handleSubmit(onSubmit)}>
            <ContentBlock
                title='Personal information'
                description='Update your username and name.'
                footer={
                    <>
                        {serverError && <p className='form-message error'>{serverError}</p>}
                        {saved && !isDirty && !serverError && <p className='form-message success'>Saved</p>}
                        <Button type='submit' disabled={!isDirty || isSubmitting}>
                            {isSubmitting ? 'Saving...' : 'Save changes'}
                        </Button>
                    </>
                }
            >
                <div className='profile-info-user'>
                    <Avatar name={user?.name} src={user?.userPicture} size={56} />
                    <div className='user-info'>
                        <span className='user-name'>{user?.name}</span>
                        <span className='user-email'>{user?.email}</span>
                    </div>
                </div>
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
