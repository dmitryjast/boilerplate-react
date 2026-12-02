import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { isAxiosError } from 'axios';
import { usersApi } from '../../../../api/users/users.api';
import { useToast } from '../../../../context/ToastContext';
import type { NotificationPreferences } from '../../../../api/users/users.types';

import ContentBlock from '../../../ui/ContentBlock/ContentBlock';
import Switch from '../../../ui/Switch/Switch';
import Button from '../../../ui/Button/Button';
import Skeleton from '../../../ui/Skeleton/Skeleton';

import { NOTIFICATION_CATEGORIES } from '../../../../data/constants';

import './NotificationsForm.scss';

export default function NotificationsForm() {

    const [preferences, setPreferences] = useState<NotificationPreferences | null>(null)
    const [loadError, setLoadError] = useState(false)
    const toast = useToast()

    const { register, handleSubmit, formState: { isDirty, isSubmitting } } = useForm<NotificationPreferences>({
        values: preferences ?? undefined,
    })

    useEffect(() => {
        let cancelled = false

        const initPreferences = async () => {
            try {
                const response = await usersApi.getNotifications()
                if(!cancelled) setPreferences(response.data)
            } catch {
                if(!cancelled) setLoadError(true)
            }
        }

        initPreferences()
        return () => { cancelled = true }
    }, [])

    const onSubmit = async (data: NotificationPreferences) => {
        try {
            const response = await usersApi.updateNotifications(data)
            setPreferences(response.data)
            toast('Notification preferences saved')
        } catch (error) {
            if(isAxiosError(error) && error.response?.status === 429) {
                toast('Too many attempts. Please try again later.', 'error')
            } else {
                toast('Something went wrong. Please try again.', 'error')
            }
        }
    }

    return (
        <form className='notifications-form' onSubmit={handleSubmit(onSubmit)}>
            <ContentBlock
                title='Email notifications'
                description='Choose which emails you want to receive.'
                footer={
                    <Button type='submit' disabled={!preferences || !isDirty || isSubmitting}>
                        {isSubmitting ? 'Saving...' : 'Save changes'}
                    </Button>
                }
            >
                <ul className='notifications-list'>
                    <li className='notification-item'>
                        <div className='notification-text'>
                            <label htmlFor='notify-security' className='notification-title'>Security alerts</label>
                            <p>Password, email and sign-in changes. These emails are always sent.</p>
                        </div>
                        <Switch id='notify-security' checked disabled readOnly />
                    </li>
                    {NOTIFICATION_CATEGORIES.map((category) => (
                        <li key={category.key} className='notification-item'>
                            <div className='notification-text'>
                                <label htmlFor={`notify-${category.key}`} className='notification-title'>{category.label}</label>
                                <p>{category.description}</p>
                            </div>
                            {!preferences && !loadError ? (
                                <Skeleton width={40} height={24} radius={999} />
                            ) : (
                                <Switch
                                    id={`notify-${category.key}`}
                                    disabled={!preferences}
                                    {...register(category.key)}
                                />
                            )}
                        </li>
                    ))}
                </ul>
                {loadError && (
                    <p className='notifications-error'>Could not load your preferences. Please reload the page.</p>
                )}
            </ContentBlock>
        </form>
    )
}
