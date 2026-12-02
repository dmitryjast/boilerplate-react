import { useState } from 'react';
import { isAxiosError } from 'axios';
import { authApi } from '../../../../api/auth/auth.api';
import { useToast } from '../../../../context/ToastContext';

import ContentBlock from '../../../ui/ContentBlock/ContentBlock';
import Button from '../../../ui/Button/Button';

import './SignOutOtherDevices.scss';

export default function SignOutOtherDevices() {

    const toast = useToast()
    const [submitting, setSubmitting] = useState(false)

    const handleSignOut = async () => {
        setSubmitting(true)
        try {
            await authApi.endOtherSessions()
            toast('Signed out of all other devices')
        } catch (err) {
            if(isAxiosError(err) && err.response?.status === 429) {
                toast('Too many attempts. Please try again later.', 'error')
            } else {
                toast('Could not sign out other devices. Please try again.', 'error')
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
                <Button type='button' variant='secondary' onClick={handleSignOut} disabled={submitting}>
                    {submitting ? 'Signing out...' : 'Sign out of all other devices'}
                </Button>
            }
        />
    )
}
