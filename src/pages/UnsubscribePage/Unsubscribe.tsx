import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { notificationsApi } from '../../api/notifications/notifications.api'
import type { UnsubscribeInfoResponse } from '../../api/notifications/notifications.types'
import { useAuth } from '../../context/AuthContext'

import HeroPage from '../../components/Hero/HeroPage'
import Breadcrumbs from '../../components/Breadcrumbs/Breadcrumbs'
import Button from '../../components/ui/Button/Button'

import { NOTIFICATION_CATEGORIES, SITE_NAME } from '../../data/constants'

import './Unsubscribe.scss'

type Status = 'loading' | 'form' | 'success' | 'invalid'

const getCategoryLabel = (key: string) =>
    NOTIFICATION_CATEGORIES.find((category) => category.key === key)?.label ?? key

export default function Unsubscribe() {

    const title = 'Unsubscribe'
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const [searchParams] = useSearchParams()
    const { user } = useAuth()

    const [token] = useState(() => searchParams.get('token'))
    const [status, setStatus] = useState<Status>(token ? 'loading' : 'invalid')
    const [info, setInfo] = useState<UnsubscribeInfoResponse | null>(null)
    const [submitting, setSubmitting] = useState(false)
    const [serverError, setServerError] = useState<string | null>(null)

    useEffect(() => {
        if(searchParams.has('token')) {
            navigate(pathname, { replace: true })
        }
    }, [searchParams, pathname, navigate])

    useEffect(() => {
        if(!token) return
        let cancelled = false

        const initInfo = async () => {
            try {
                const response = await notificationsApi.getUnsubscribeInfo(token)
                if(cancelled) return
                setInfo(response.data)
                setStatus('form')
            } catch {
                if(!cancelled) setStatus('invalid')
            }
        }

        initInfo()
        return () => { cancelled = true }
    }, [token])

    const handleUnsubscribe = async () => {
        if(!token) return
        setSubmitting(true)
        setServerError(null)

        try {
            await notificationsApi.unsubscribe({ token })
            setStatus('success')
        } catch (error) {
            if(isAxiosError(error) && error.response?.status === 400) {
                setStatus('invalid')
            } else if(isAxiosError(error) && error.response?.status === 429) {
                setServerError('Too many attempts. Please try again later.')
            } else {
                setServerError('Something went wrong. Please try again.')
            }
        } finally {
            setSubmitting(false)
        }
    }

    const settingsLink = user ? '/dashboard/profile/notifications' : '/login'
    const settingsLabel = user ? 'Notification Settings' : 'Sign In'

    return(
        <>
            <title>{`${title} | ${SITE_NAME}`}</title>
            <HeroPage title={title} />
            <Breadcrumbs items={[
                { label: 'Home', link: '/' },
                { label: title },
            ]} />

            <section className='section-unsubscribe pt-60 pb-120'>
                <div className="container">
                    <div className="section-inner">
                        {status === 'loading' && (
                            <p>Checking your link...</p>
                        )}
                        {status === 'invalid' && (
                            <>
                                <p>This unsubscribe link is invalid.</p>
                                <p>You can manage your email preferences in your notification settings.</p>
                                <Button as={Link} to={settingsLink}>{settingsLabel}</Button>
                            </>
                        )}
                        {status === 'form' && info && (
                            <>
                                <p>Stop receiving <strong>{getCategoryLabel(info.category)}</strong> emails at <strong>{info.email}</strong>?</p>
                                <p>Security and account emails will still be sent.</p>
                                {serverError && <p className='error-message'>{serverError}</p>}
                                <Button type='button' onClick={handleUnsubscribe} disabled={submitting}>
                                    {submitting ? 'Unsubscribing...' : 'Unsubscribe'}
                                </Button>
                            </>
                        )}
                        {status === 'success' && info && (
                            <>
                                <p>You have been unsubscribed from <strong>{getCategoryLabel(info.category)}</strong> emails.</p>
                                <p>You can turn them back on any time in your notification settings.</p>
                                <Button as={Link} to={settingsLink}>{settingsLabel}</Button>
                            </>
                        )}
                    </div>
                </div>
            </section>
        </>
    )
}
