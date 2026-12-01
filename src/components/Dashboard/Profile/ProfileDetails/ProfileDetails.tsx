import { useEffect, useState } from 'react';
import { Copy, Check } from 'lucide-react'
import { useAuth } from '../../../../context/AuthContext';

import ContentBlock from '../../../ui/ContentBlock/ContentBlock';
import Badge from '../../../ui/Badge/Badge';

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
    const [copied, setCopied] = useState(false)

    useEffect(() => {
        if(!copied) return
        const timeout = setTimeout(() => setCopied(false), 2000)
        return () => clearTimeout(timeout)
    }, [copied])

    const handleCopy = async () => {
        if(!user) return
        try {
            await navigator.clipboard.writeText(String(user.id))
            setCopied(true)
        } catch (err) {
            console.error(err)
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
                    <dt>Role</dt>
                    <dd>
                        <Badge variant='accent' className='details-role'>{user?.userRole}</Badge>
                    </dd>
                </div>
                <div className='details-row'>
                    <dt>Member since</dt>
                    <dd>{formatDate(user?.createdAt)}</dd>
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
                            aria-label={copied ? 'Copied' : 'Copy account ID'}
                            title={copied ? 'Copied' : 'Copy'}
                            onClick={handleCopy}
                        >
                            {copied ? <Check size={16} /> : <Copy size={16} />}
                        </button>
                    </dd>
                </div>
            </dl>
        </ContentBlock>
    )
}
