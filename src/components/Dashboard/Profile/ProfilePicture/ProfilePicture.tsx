import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { isAxiosError } from 'axios';
import { useAuth } from '../../../../context/AuthContext';
import { usersApi } from '../../../../api/users/users.api';

import Avatar from '../../../ui/Avatar/Avatar';
import Button from '../../../ui/Button/Button';

import './ProfilePicture.scss';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 2 * 1024 * 1024

export default function ProfilePicture() {

    const { user, refreshUser } = useAuth()
    const inputRef = useRef<HTMLInputElement>(null)
    const [preview, setPreview] = useState<string | null>(null)
    const [uploading, setUploading] = useState(false)
    const [removing, setRemoving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if(!preview) return
        return () => URL.revokeObjectURL(preview)
    }, [preview])

    const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        e.target.value = ''
        if(!file) return
        setError(null)

        if(!ALLOWED_TYPES.includes(file.type)) {
            setError('Please choose a JPG, PNG or WebP image.')
            return
        }
        if(file.size > MAX_SIZE) {
            setError('The image must be 2 MB or smaller.')
            return
        }

        setPreview(URL.createObjectURL(file))
        setUploading(true)
        try {
            await usersApi.uploadPicture(file)
            await refreshUser()
        } catch (err) {
            const status = isAxiosError(err) ? err.response?.status : undefined
            const message = isAxiosError(err) ? err.response?.data?.message : undefined

            if(status === 413) {
                setError('The image must be 2 MB or smaller.')
            } else if(status === 400 && typeof message === 'string') {
                setError(message)
            } else if(status === 429) {
                setError('Too many attempts. Please try again later.')
            } else {
                setError('Could not upload the image. Please try again.')
            }
        } finally {
            setPreview(null)
            setUploading(false)
        }
    }

    const handleRemove = async () => {
        setError(null)
        setRemoving(true)
        try {
            await usersApi.removePicture()
            await refreshUser()
        } catch {
            setError('Could not remove the image. Please try again.')
        } finally {
            setRemoving(false)
        }
    }

    return (
        <div className='profile-picture'>
            <div className={`profile-picture-image ${uploading ? 'uploading' : ''}`}>
                <Avatar name={user?.name} src={preview ?? user?.userPicture} size={64} />
            </div>
            <div className='profile-picture-actions'>
                <div className='actions-row'>
                    <Button
                        type='button'
                        variant='secondary'
                        onClick={() => inputRef.current?.click()}
                        disabled={uploading || removing}
                    >
                        {uploading ? 'Uploading...' : 'Upload photo'}
                    </Button>
                    {user?.userPicture && (
                        <Button
                            type='button'
                            variant='secondary'
                            onClick={handleRemove}
                            disabled={uploading || removing}
                        >
                            {removing ? 'Removing...' : 'Remove'}
                        </Button>
                    )}
                </div>
                {error
                    ? <p className='profile-picture-error'>{error}</p>
                    : <p className='profile-picture-hint'>JPG, PNG or WebP, up to 2 MB.</p>
                }
                <input
                    ref={inputRef}
                    type='file'
                    accept={ALLOWED_TYPES.join(',')}
                    className='profile-picture-input'
                    onChange={handleFileChange}
                />
            </div>
        </div>
    )
}
