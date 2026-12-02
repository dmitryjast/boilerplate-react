import { useState, useRef, useEffect } from 'react'
import { useSearchParams, useNavigate, useLocation, Link } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { useAuth } from '../../../context/AuthContext'
import { authApi } from '../../../api/auth/auth.api'
import Button from '../../ui/Button/Button'

import './VerificationForm.scss'

export default function VerificationForm() {

    const { user, isLoading, refreshUser } = useAuth()
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const [searchParams] = useSearchParams()

    const [{ token, userId }] = useState(() => ({
        token: searchParams.get('token'),
        userId: searchParams.get('userId'),
    }))

    const [sent, setSent] = useState(false)
    const [code, setCode] = useState(['', '', '', '', '', ''])
    const [error, setError] = useState<string | null>(null)
    const [verified, setVerified] = useState(false)
    const [resendCooldown, setResendCooldown] = useState(0)
    const [checking, setChecking] = useState(false)
    const inputsRef = useRef<(HTMLInputElement | null)[]>([])
    const verifyStartedRef = useRef(false)

    useEffect(() => {
        if(searchParams.has('token') || searchParams.has('userId')) {
            navigate(pathname, { replace: true })
        }
    }, [searchParams, pathname, navigate])

    // Auto verify by link
    useEffect(() => {
        if(!token || !userId || verifyStartedRef.current) return
        verifyStartedRef.current = true

        const verifyByToken = async () => {
            setChecking(true)
            setError(null)
            try {
                await authApi.verifyEmail({
                    userId: Number(userId),
                    tokenOrCode: token,
                })
                setVerified(true)
            } catch (error) {
                if(isAxiosError(error) && error.response?.status === 429) {
                    setError('Too many attempts. Please try again later.')
                } else {
                    setError('Link expired or invalid. Please request a new verification email.')
                }
            } finally {
                setChecking(false)
            }
        }

        verifyByToken()
    }, [token, userId])

    // After link verification: update the user if logged in, then redirect
    useEffect(() => {
        if(!token || !verified || isLoading) return
        if(user && !user.verifiedAt) refreshUser()
        const timeout = setTimeout(() => navigate(user ? '/' : '/login'), 3000)
        return () => clearTimeout(timeout)
    }, [token, verified, isLoading, user, refreshUser, navigate])

    // Focus first input when form appears
    useEffect(() => {
        if(sent) {
            inputsRef.current[0]?.focus()
        }
    }, [sent])

    // Resend cooldown timer
    useEffect(() => {
        if(resendCooldown <= 0) return
        const timeout = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000)
        return () => clearTimeout(timeout)
    }, [resendCooldown])

    const formatCooldown = (totalSeconds: number) => {
        const minutes = Math.floor(totalSeconds / 60)
        const seconds = totalSeconds % 60
        return `${minutes}:${seconds.toString().padStart(2, '0')}`
    }

    const handleSend = async () => {
        setError(null)
        try {
            await authApi.sendVerification()
            setSent(true)
        } catch (err) {
            console.error(err)
            if(isAxiosError(err) && err.response?.status === 429) {
                setError('Too many attempts. Please try again later.')
            }
        }
    }

    const handleResend = async () => {
        setError(null)
        try {
            await authApi.sendVerification()
            setCode(['', '', '', '', '', ''])
            setResendCooldown(59)
        } catch (err) {
            console.error(err)
            if(isAxiosError(err) && err.response?.status === 429) {
                setError('Too many attempts. Please try again later.')
            }
        }
    }

    const handleCodeChange = (index: number, value: string) => {
        const digit = value.replace(/[^0-9A-Za-z]/g, '')
        const newCode = [...code]
        newCode[index] = digit
        setCode(newCode)
        if(digit && index < 5) {
            inputsRef.current[index + 1]?.focus()
        }
    }

    const handleCodeKeyDown = (index: number, e: React.KeyboardEvent) => {
        if(e.key === 'Backspace' && !code[index] && index > 0) {
            inputsRef.current[index - 1]?.focus()
        }
    }

    const handleCodePaste = (e: React.ClipboardEvent) => {
        e.preventDefault()
        const pasted = e.clipboardData.getData('text').replace(/[^0-9A-Za-z]/g, '').slice(0, 6)
        if(!pasted) return
        const newCode = [...code]
        pasted.split('').forEach((char, i) => { newCode[i] = char })
        setCode(newCode)
        inputsRef.current[Math.min(pasted.length, 5)]?.focus()
    }

    const handleCheck = async () => {
        setError(null)
        setChecking(true)
        try {
            await authApi.verifyEmail({
                userId: user!.id,
                tokenOrCode: code.join(''),
            })
            setVerified(true)
            await refreshUser()
        } catch (error) {
            if(isAxiosError(error) && error.response?.status === 429) {
                setError('Too many attempts. Please try again later.')
            } else {
                setError('Invalid or expired code. Please try again.')
            }
        } finally {
            setChecking(false)
        }
    }

    return (
        <div className='verification-form'>
            {/* Auto verify by link */}
            {token && userId ? (
                checking ? (
                    <p>Verifying your email...</p>
                ) : verified ? (
                    <p>✅ Email verified successfully! {user ? 'Redirecting in 3 seconds...' : 'Redirecting to login...'}</p>
                ) : error ? (
                    <>
                        <p className='code-error'>{error}</p>
                        {isLoading ? null : user ? (
                            <Button onClick={handleSend} disabled={sent}>
                                {sent ? 'Sent, check your email' : 'Send new verification email'}
                            </Button>
                        ) : (
                            <p><Link to='/login'>Log in</Link> to request a new verification email.</p>
                        )}
                    </>
                ) : null
            ) : isLoading ? null : !user ? (
                <p>Please <Link to='/login'>log in</Link> to verify your email.</p>
            ) : user.verifiedAt && !verified ? (
                <p>✅ Your email is already verified!</p>
            ) : verified ? (
                <p>✅ Email verified successfully!</p>
            ) : (
                <>
                    <div className='column-left'>
                        <span>Please verify your email address to unlock full application functionality.</span>
                    </div>
                    <div className='column-right'>
                        {!sent ? (
                            <Button variant='checkout' onClick={handleSend}>
                                Send verification email
                            </Button>
                        ) : (
                            <>
                                <p>Code sent! Check your email.</p>
                                <div className='code-inputs'>
                                    {code.map((digit, i) => (
                                        <input
                                            key={i}
                                            type='text'
                                            inputMode='numeric'
                                            autoComplete='one-time-code'
                                            maxLength={1}
                                            value={digit}
                                            onChange={(e) => handleCodeChange(i, e.target.value)}
                                            onKeyDown={(e) => handleCodeKeyDown(i, e)}
                                            onPaste={handleCodePaste}
                                            ref={(el) => { inputsRef.current[i] = el }}
                                            className='code-input'
                                        />
                                    ))}
                                </div>
                                {error && <p className='code-error'>{error}</p>}
                                <div className='actions'>
                                    <Button
                                        type='button'
                                        onClick={handleCheck}
                                        disabled={code.some((d) => !d) || checking}
                                    >
                                        {checking ? 'Verifying...' : 'Verify email'}
                                    </Button>
                                    <Button
                                        type='button'
                                        variant='secondary'
                                        onClick={handleResend}
                                        disabled={resendCooldown > 0}
                                    >
                                        {resendCooldown > 0 ? `Resend (${formatCooldown(resendCooldown)})` : 'Resend'}
                                    </Button>
                                </div>
                            </>
                        )}
                    </div>
                </>
            )}
        </div>
    )
}