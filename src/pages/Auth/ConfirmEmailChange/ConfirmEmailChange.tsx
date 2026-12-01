import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { authApi } from '../../../api/auth/auth.api'
import { useAuth } from '../../../context/AuthContext'

import HeroPage from '../../../components/Hero/HeroPage'
import Breadcrumbs from '../../../components/Breadcrumbs/Breadcrumbs'
import CheckBox from '../../../components/ui/CheckBox/CheckBox'
import Button from '../../../components/ui/Button/Button'

import { SITE_NAME } from '../../../data/constants'

import './ConfirmEmailChange.scss'

type Status = 'form' | 'success' | 'invalid' | 'taken'

export default function ConfirmEmailChange() {

    const title = 'Confirm Email Change'
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const [searchParams] = useSearchParams()
    const { user, refreshUser } = useAuth()

    const [link] = useState(() => ({
        token: searchParams.get('token'),
        userId: searchParams.get('userId'),
    }))
    const isValidLink = !!link.token && /^\d+$/.test(link.userId ?? '')

    const [status, setStatus] = useState<Status>(isValidLink ? 'form' : 'invalid')
    const [logoutOtherDevices, setLogoutOtherDevices] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [serverError, setServerError] = useState<string | null>(null)

    useEffect(() => {
        if(searchParams.has('token') || searchParams.has('userId')) {
            navigate(pathname, { replace: true })
        }
    }, [searchParams, pathname, navigate])

    const handleConfirm = async () => {
        if(!link.token || !link.userId) return
        setSubmitting(true)
        setServerError(null)

        try {
            await authApi.confirmEmailChange({
                userId: Number(link.userId),
                token: link.token,
                logoutOtherDevices,
            })
            if(user) await refreshUser()
            setStatus('success')
        } catch (error) {
            if(isAxiosError(error) && error.response?.status === 400) {
                setStatus('invalid')
            } else if(isAxiosError(error) && error.response?.status === 409) {
                setStatus('taken')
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

            <section className='section-confirm-email-change pt-60 pb-120'>
                <div className="container">
                    <div className="section-inner">
                        {status === 'invalid' && (
                            <>
                                <p>This confirmation link is invalid or has expired.</p>
                                <p>Request a new email change from your profile settings.</p>
                                <Button as={Link} to={user ? '/dashboard/profile/general' : '/login'}>
                                    {user ? 'Go to Profile' : 'Sign In'}
                                </Button>
                            </>
                        )}
                        {status === 'taken' && (
                            <>
                                <p>This email address is already used by another account, so the change was cancelled.</p>
                                <p>Request a change to a different address from your profile settings.</p>
                                <Button as={Link} to={user ? '/dashboard/profile/general' : '/login'}>
                                    {user ? 'Go to Profile' : 'Sign In'}
                                </Button>
                            </>
                        )}
                        {status === 'success' && (
                            <>
                                <p>Your email has been changed. Use the new address to sign in from now on.</p>
                                <Button as={Link} to={user ? '/dashboard/profile/general' : '/login'}>
                                    {user ? 'Go to Profile' : 'Sign In'}
                                </Button>
                            </>
                        )}
                        {status === 'form' && (
                            <>
                                <p>Confirm that you want to use this email address for your account. Your old address will stop working for sign in.</p>
                                <CheckBox
                                    label='Log out of all other devices'
                                    checked={logoutOtherDevices}
                                    onChange={(e) => setLogoutOtherDevices(e.target.checked)}
                                />
                                {serverError && <p className='error-message'>{serverError}</p>}
                                <Button type='button' onClick={handleConfirm} disabled={submitting}>
                                    {submitting ? 'Confirming...' : 'Confirm Email Change'}
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </section>
        </>
    )
}
