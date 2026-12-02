import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { isAxiosError } from 'axios';
import { Camera, Pencil, Upload, Trash2 } from 'lucide-react';
import { useAuth } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';
import { usersApi } from '../../../../api/users/users.api';

import Avatar from '../../../ui/Avatar/Avatar';
import DropDown from '../../../ui/DropDown/DropDown';
import Badge from '../../../ui/Badge/Badge';

import './ProfilePicture.scss';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 2 * 1024 * 1024

interface ProfilePictureProps {
    displayName?: string;
}

export default function ProfilePicture({ displayName }: ProfilePictureProps) {

    const { user, refreshUser } = useAuth()
    const toast = useToast()
    const inputRef = useRef<HTMLInputElement>(null)
    const [preview, setPreview] = useState<string | null>(null)
    const [uploading, setUploading] = useState(false)
    const [removing, setRemoving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const hasPicture = !!user?.userPicture
    const isBusy = uploading || removing

    const openFilePicker = () => inputRef.current?.click()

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
            toast('Photo updated')
        } catch (err) {
            const status = isAxiosError(err) ? err.response?.status : undefined
            const message = isAxiosError(err) ? err.response?.data?.message : undefined

            if(status === 413) {
                setError('The image must be 2 MB or smaller.')
            } else if(status === 400 && typeof message === 'string') {
                setError(message)
            } else if(status === 429) {
                toast('Too many attempts. Please try again later.', 'error')
            } else {
                toast('Could not upload the image. Please try again.', 'error')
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
            toast('Photo removed')
        } catch {
            toast('Could not remove the image. Please try again.', 'error')
        } finally {
            setRemoving(false)
        }
    }

    return (
        <div className='profile-picture'>
            <div className={`profile-picture-image ${uploading ? 'uploading' : ''}`}>
                <button
                    type='button'
                    className='profile-picture-trigger'
                    aria-label={hasPicture ? 'Change photo' : 'Upload photo'}
                    onClick={openFilePicker}
                    disabled={isBusy}
                >
                    <Avatar name={user?.name} src={preview ?? user?.userPicture} size={64} />
                    <span className='profile-picture-overlay'>
                        <Camera size={20} />
                    </span>
                </button>
                <div className='profile-picture-edit'>
                    {hasPicture && !isBusy ? (
                        <DropDown
                            label={
                                <button type='button' className='profile-picture-badge' aria-label='Edit photo'>
                                    <Pencil size={14} />
                                </button>
                            }
                            items={[
                                { label: 'Change photo', icon: <Upload size={16} />, onClick: openFilePicker },
                                { label: 'Remove photo', icon: <Trash2 size={16} />, onClick: handleRemove, danger: true },
                            ]}
                        />
                    ) : (
                        <button
                            type='button'
                            className='profile-picture-badge'
                            aria-label='Upload photo'
                            onClick={openFilePicker}
                            disabled={isBusy}
                        >
                            <Pencil size={14} />
                        </button>
                    )}
                </div>
            </div>
            <div className='profile-picture-info'>
                <p className='profile-picture-name'>{displayName || user?.name}</p>
                <Badge variant='accent' className='profile-picture-role'>{user?.userRole}</Badge>
                {error ? (
                    <p className='profile-picture-error'>{error}</p>
                ) : isBusy && (
                    <p className='profile-picture-hint'>{uploading ? 'Uploading...' : 'Removing...'}</p>
                )}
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
