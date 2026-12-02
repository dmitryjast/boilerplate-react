import { useEffect, useRef, useState } from 'react';
import { CircleCheck, TriangleAlert, Info, X } from 'lucide-react';

import './Toast.scss';

export type ToastKind = 'success' | 'error' | 'info';

interface ToastProps {
    message: string;
    kind?: ToastKind;
    duration?: number;
    onClose: () => void;
    className?: string;
}

const icons = {
    success: CircleCheck,
    error: TriangleAlert,
    info: Info,
};

export default function Toast({ message, kind = 'success', duration = 4500, onClose, className }: ToastProps) {

    const [isPaused, setIsPaused] = useState(false)
    const remainingRef = useRef(duration)
    const onCloseRef = useRef(onClose)

    useEffect(() => {
        onCloseRef.current = onClose
    }, [onClose])

    useEffect(() => {
        if(isPaused) return

        const startedAt = Date.now()
        const timeout = setTimeout(() => onCloseRef.current(), remainingRef.current)

        return () => {
            clearTimeout(timeout)
            remainingRef.current -= Date.now() - startedAt
        }
    }, [isPaused])

    const Icon = icons[kind]

    return (
        <div
            className={`toast toast-${kind} ${className ?? ''}`}
            role={kind === 'error' ? 'alert' : 'status'}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
        >
            <Icon size={18} className='toast-icon' />
            <span className='toast-message'>{message}</span>
            <button type='button' className='toast-close' aria-label='Dismiss' onClick={onClose}>
                <X size={16} />
            </button>
        </div>
    )
}
