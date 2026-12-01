import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { authApi } from '../../../api/auth/auth.api'
import { useAuth } from '../../../context/AuthContext'

import HeroPage from '../../../components/Hero/HeroPage'
import Breadcrumbs from '../../../components/Breadcrumbs/Breadcrumbs'
import Button from '../../../components/ui/Button/Button'

import { SITE_NAME } from '../../../data/constants'

import './CancelEmailChange.scss'

type Status = 'form' | 'success' | 'invalid'

export default function CancelEmailChange() {

    const title = 'Cancel Email Change'
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const [searchParams] = useSearchParams()
    const { user, logout } = useAuth()

    const [link] = useState(() => ({
        token: searchParams.get('token'),
        userId: searchParams.get('userId'),
    }))
    const isValidLink = !!link.token && /^\d+$/.test(link.userId ?? '')

    const [status, setStatus] = useState<Status>(isValidLink ? 'form' : 'invalid')
    const [submitting, setSubmitting] = useState(false)
    const [serverError, setServerError] = useState<string | null>(null)

    useEffect(() => {
        if(searchParams.has('token') || searchParams.has('userId')) {
            navigate(pathname, { replace: true })
        }
    }, [searchParams, pathname, navigate])

    const handleCancel = async () => {
        if(!link.token || !link.userId) return
        setSubmitting(true)
        setServerError(null)

        try {
            await authApi.cancelEmailChange({
                userId: Number(link.userId),
                token: link.token,
            })
            if(user) logout()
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

    return(
        <>
            <title>{`${title} | ${SITE_NAME}`}</title>
            <HeroPage title={title} />
            <Breadcrumbs items={[
                { label: 'Home', link: '/' },
                { label: title },
            ]} />

            <section className='section-cancel-email-change pt-60 pb-120'>
                <div className="container">
                    <div className="section-inner">
                        {status === 'invalid' && (
                            <>
                                <p>This link is invalid or has expired. The email change may have already been confirmed or cancelled.</p>
                                <p>If you didn't request the change, reset your password to secure your account.</p>
                                <Button as={Link} to='/forgot'>Reset Password</Button>
                            </>
                        )}
                        {status === 'success' && (
                            <>
                                <p>The email change has been cancelled and you have been logged out on all devices.</p>
                                <p>Someone may know your password. Please reset it now.</p>
                                <Button as={Link} to='/forgot'>Reset Password</Button>
                            </>
                        )}
                        {status === 'form' && (
                            <>
                                <p>Didn't request an email change? Cancel it to keep your current email address.</p>
                                <p>For your security, you will be logged out on all devices and asked to reset your password.</p>
                                {serverError && <p className='error-message'>{serverError}</p>}
                                <Button type='button' onClick={handleCancel} disabled={submitting}>
                                    {submitting ? 'Cancelling...' : 'Cancel Email Change'}
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </section>
        </>
    )
}
