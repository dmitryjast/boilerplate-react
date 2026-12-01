import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { isAxiosError } from 'axios';
import { usersApi } from '../../../../api/users/users.api';
import type { NotificationPreferences } from '../../../../api/users/users.types';

import ContentBlock from '../../../ui/ContentBlock/ContentBlock';
import Switch from '../../../ui/Switch/Switch';
import Button from '../../../ui/Button/Button';

import { NOTIFICATION_CATEGORIES } from '../../../../data/constants';

import './NotificationsForm.scss';

export default function NotificationsForm() {

    const [preferences, setPreferences] = useState<NotificationPreferences | null>(null)
    const [loadError, setLoadError] = useState(false)
    const [saved, setSaved] = useState(false)
    const [serverError, setServerError] = useState<string | null>(null)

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
        setSaved(false)
        setServerError(null)
        try {
            const response = await usersApi.updateNotifications(data)
            setPreferences(response.data)
            setSaved(true)
        } catch (error) {
            if(isAxiosError(error) && error.response?.status === 429) {
                setServerError('Too many attempts. Please try again later.')
            } else {
                setServerError('Something went wrong. Please try again.')
            }
        }
    }

    return (
        <form className='notifications-form' onSubmit={handleSubmit(onSubmit)}>
            <ContentBlock
                title='Email notifications'
                description='Choose which emails you want to receive.'
                footer={
                    <>
                        {serverError && <p className='form-message error'>{serverError}</p>}
                        {saved && !isDirty && !serverError && <p className='form-message success'>Saved</p>}
                        <Button type='submit' disabled={!preferences || !isDirty || isSubmitting}>
                            {isSubmitting ? 'Saving...' : 'Save changes'}
                        </Button>
                    </>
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
                            <Switch
                                id={`notify-${category.key}`}
                                disabled={!preferences}
                                {...register(category.key)}
                            />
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
