import { Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import type { ReactNode } from 'react'
import type { Permission } from '../../api/auth/auth.types'

interface PermissionRouteProps {
    permission: Permission
    fallback?: ReactNode
    children?: ReactNode
}

export default function PermissionRoute({ permission, fallback = null, children }: PermissionRouteProps) {
    const { can } = useAuth()

    if(!can(permission)) return <>{fallback}</>

    return children ? <>{children}</> : <Outlet />
}
