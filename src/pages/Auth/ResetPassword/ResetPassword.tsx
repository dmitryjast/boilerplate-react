import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { authApi } from '../../../api/auth/auth.api'
import { useAuth } from '../../../context/AuthContext'
import { resetPasswordSchema, type ResetPasswordFormData } from '../../../schemas/reset-password.schema'

import HeroPage from '../../../components/Hero/HeroPage'
import Breadcrumbs from '../../../components/Breadcrumbs/Breadcrumbs'
import Input from '../../../components/ui/Input/Input'
import Button from '../../../components/ui/Button/Button'

import { SITE_NAME } from '../../../data/constants'

import './ResetPassword.scss'

export default function ResetPassword() {

    const title = 'Reset Password'
    const navigate = useNavigate()
    const { user, logout } = useAuth()
    const { pathname } = useLocation()
    const [searchParams] = useSearchParams()
    const [success, setSuccess] = useState(false)
    const [serverError, setServerError] = useState<string | null>(null)

    const [{ token, userId }] = useState(() => ({
        token: searchParams.get('token'),
        userId: searchParams.get('userId'),
    }))
    const isValidLink = !!token && /^\d+$/.test(userId ?? '')

    useEffect(() => {
        if(searchParams.has('token') || searchParams.has('userId')) {
            navigate(pathname, { replace: true })
        }
    }, [searchParams, pathname, navigate])

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ResetPasswordFormData>({
        resolver: zodResolver(resetPasswordSchema)
    })

    const onSubmit = async (data: ResetPasswordFormData) => {
        if(!token || !userId) return
        setServerError(null)

        try {
            await authApi.resetPassword({
                userId: Number(userId),
                token,
                newPassword: data.password,
            })
            if(user) await logout()
            setSuccess(true)
            setTimeout(() => navigate('/login'), 3000)
        } catch (error) {
            if(isAxiosError(error) && error.response?.status === 401) {
                setServerError('Reset link expired or invalid. Please request a new one.')
            } else if(isAxiosError(error) && error.response?.status === 429) {
                setServerError('Too many attempts. Please try again later.')
            } else {
                setServerError('Something went wrong. Please try again.')
            }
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

            <section className='section-reset-password pt-60 pb-120'>
                <div className="container">
                    <div className="section-inner">
                        {!isValidLink ? (
                            <p>Invalid reset link. <Link to='/forgot'>Request a new one</Link></p>
                        ) : success ? (
                            <p>Password successfully reset! Redirecting to login...</p>
                        ) : (
                            <form onSubmit={handleSubmit(onSubmit)}>
                                <Input
                                    label="New Password"
                                    type="password"
                                    placeholder="Enter new password"
                                    autoComplete="new-password"
                                    errorMessage={errors.password?.message}
                                    {...register('password')}
                                />
                                <Input
                                    label="Confirm Password"
                                    type="password"
                                    placeholder="Confirm new password"
                                    autoComplete="new-password"
                                    errorMessage={errors.confirmPassword?.message}
                                    {...register('confirmPassword')}
                                />
                                {serverError && <p className='error-message'>{serverError}</p>}
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? 'Resetting...' : 'Reset Password'}
                                </Button>
                            </form>
                        )}
                    </div>
                </div>
            </section>
        </>
    )
}