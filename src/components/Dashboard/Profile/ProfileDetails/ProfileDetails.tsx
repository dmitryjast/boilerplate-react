import { Copy } from 'lucide-react'
import { useAuth } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';

import ContentBlock from '../../../ui/ContentBlock/ContentBlock';

import './ProfileDetails.scss';

const formatDate = (value?: Date | string, withTime = false) => {
    if(!value) return '—'
    return new Date(value).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        ...(withTime && { hour: 'numeric', minute: '2-digit' }),
    })
}

export default function ProfileDetails() {

    const { user } = useAuth()
    const toast = useToast()

    const handleCopy = async () => {
        if(!user) return
        try {
            await navigator.clipboard.writeText(String(user.id))
            toast('Account ID copied')
        } catch {
            toast('Could not copy. Please copy it manually.', 'error')
        }
    }

    return (
        <ContentBlock
            className='profile-details'
            title='Account details'
            description='General information about your account.'
        >
            <dl className='details-list'>
                <div className='details-row'>
                    <dt>Member since</dt>
                    <dd>{formatDate(user?.createdAt)}</dd>
                </div>
                <div className='details-row'>
                    <dt>Email verified</dt>
                    <dd>{user?.verifiedAt ? formatDate(user.verifiedAt) : 'Not verified'}</dd>
                </div>
                <div className='details-row'>
                    <dt>Last updated</dt>
                    <dd>{formatDate(user?.updatedAt, true)}</dd>
                </div>
                <div className='details-row'>
                    <dt>Account ID</dt>
                    <dd>
                        <span className='details-id'>{user?.id}</span>
                        <button
                            type='button'
                            className='details-copy'
                            aria-label='Copy account ID'
                            title='Copy'
                            onClick={handleCopy}
                        >
                            <Copy size={16} />
                        </button>
                    </dd>
                </div>
            </dl>
        </ContentBlock>
    )
}
