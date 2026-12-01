import { useState } from 'react';
import { isAxiosError } from 'axios';
import { authApi } from '../../../../api/auth/auth.api';

import ContentBlock from '../../../ui/ContentBlock/ContentBlock';
import Button from '../../../ui/Button/Button';

import './SignOutOtherDevices.scss';

export default function SignOutOtherDevices() {

    const [submitting, setSubmitting] = useState(false)
    const [done, setDone] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleSignOut = async () => {
        setError(null)
        setDone(false)
        setSubmitting(true)
        try {
            await authApi.endOtherSessions()
            setDone(true)
        } catch (err) {
            if(isAxiosError(err) && err.response?.status === 429) {
                setError('Too many attempts. Please try again later.')
            } else {
                setError('Could not sign out other devices. Please try again.')
            }
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <ContentBlock
            className='sign-out-other-devices'
            title='Sign out of other devices'
            description="Ends every session except this one. Use it if you forgot to sign out somewhere or don't recognize recent activity."
            footer={
                <>
                    {error && <p className='form-message error'>{error}</p>}
                    {done && !error && <p className='form-message success'>Other sessions ended</p>}
                    <Button type='button' variant='secondary' onClick={handleSignOut} disabled={submitting}>
                        {submitting ? 'Signing out...' : 'Sign out of all other devices'}
                    </Button>
                </>
            }
        />
    )
}
