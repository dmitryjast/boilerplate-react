import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'

import Toast, { type ToastKind } from '../components/ui/Toast/Toast'

interface ToastItem {
    id: number
    message: string
    kind: ToastKind
}

type ShowToast = (message: string, kind?: ToastKind) => void

const MAX_TOASTS = 3

const DURATIONS: Record<ToastKind, number> = {
    success: 4500,
    info: 4500,
    error: 7000,
}

const ToastContext = createContext<ShowToast | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {

    const [toasts, setToasts] = useState<ToastItem[]>([])
    const nextIdRef = useRef(0)

    const dismiss = useCallback((id: number) => {
        setToasts((list) => list.filter((item) => item.id !== id))
    }, [])

    const toast = useCallback<ShowToast>((message, kind = 'success') => {
        const id = ++nextIdRef.current
        setToasts((list) => [
            ...list.filter((item) => item.message !== message || item.kind !== kind),
            { id, message, kind },
        ].slice(-MAX_TOASTS))
    }, [])

    return (
        <ToastContext.Provider value={toast}>
            {children}
            <div className='toast-stack' aria-live='polite'>
                {toasts.map((item) => (
                    <Toast
                        key={item.id}
                        message={item.message}
                        kind={item.kind}
                        duration={DURATIONS[item.kind]}
                        onClose={() => dismiss(item.id)}
                    />
                ))}
            </div>
        </ToastContext.Provider>
    )
}

export function useToast() {
    const context = useContext(ToastContext)

    if(!context) {
        throw new Error('useToast must be used within ToastProvider')
    }

    return context
}
