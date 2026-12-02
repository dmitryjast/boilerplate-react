import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CircleCheck, CircleAlert, Pencil } from 'lucide-react';
import { usersApi } from '../../../api/users/users.api';
import type { PaginatedResponse, UserListItem, UsersSort } from '../../../api/users/users.types';

import ContentBlock from '../../../components/ui/ContentBlock/ContentBlock';
import ContentTable, { type ContentTableColumn, type ContentTableSort } from '../../../components/ui/ContentTable/ContentTable';
import SearchInput from '../../../components/ui/SearchInput/SearchInput';
import Pagination from '../../../components/ui/Pagination/Pagination';
import Avatar from '../../../components/ui/Avatar/Avatar';
import Badge from '../../../components/ui/Badge/Badge';
import Skeleton from '../../../components/ui/Skeleton/Skeleton';

import { SITE_NAME } from '../../../data/constants';

import './Users.scss';

const PAGE_SIZE = 20
const DEFAULT_SORT: UsersSort = '-createdAt'
const SORT_KEYS = ['createdAt', 'name', 'verified', 'role'] as const
const FIRST_DIRECTION: Record<string, ContentTableSort['direction']> = {
    createdAt: 'desc',
    name: 'asc',
    verified: 'desc',
    role: 'asc',
}

const parseSort = (value: string | null): ContentTableSort => {
    const key = value?.replace(/^-/, '') ?? ''
    if(!value || !(SORT_KEYS as readonly string[]).includes(key)) return parseSort(DEFAULT_SORT)
    return { key, direction: value.startsWith('-') ? 'desc' : 'asc' }
}

const toSortParam = (sort: ContentTableSort) => `${sort.direction === 'desc' ? '-' : ''}${sort.key}` as UsersSort

const formatDate = (value: string) => new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
})

const getColumns = (from: string): ContentTableColumn<UserListItem>[] => [
    {
        key: 'user',
        header: 'User',
        sortKey: 'name',
        sortLabels: ['Name A–Z', 'Name Z–A'],
        primary: true,
        skeleton: (
            <div className='users-cell-user'>
                <Skeleton width={32} height={32} radius='50%' />
                <div className='user-text'>
                    <Skeleton width={120} height={14} />
                    <Skeleton width={160} height={12} />
                </div>
            </div>
        ),
        render: (user) => {
            const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ')
            return (
                <div className='users-cell-user'>
                    <Avatar name={user.name} src={user.userPicture} size={32} />
                    <div className='user-text'>
                        <Link to={`/dashboard/users/${user.id}`} state={{ from }} className='user-name'>{fullName || user.name}</Link>
                        <span className='user-email'>{user.email}</span>
                    </div>
                </div>
            )
        },
    },
    {
        key: 'username',
        header: 'Username',
        skeleton: <Skeleton width={80} height={14} />,
        render: (user) => <span className='users-cell-muted'>@{user.name}</span>,
    },
    {
        key: 'role',
        header: 'Role',
        sortKey: 'role',
        sortLabels: ['Role: admin first', 'Role: user first'],
        skeleton: <Skeleton width={52} height={20} radius={999} />,
        render: (user) => <Badge variant='accent' className='users-role'>{user.userRole}</Badge>,
    },
    {
        key: 'status',
        header: 'Email',
        sortKey: 'verified',
        sortLabels: ['Not verified first', 'Verified first'],
        skeleton: <Skeleton width={92} height={20} radius={999} />,
        render: (user) => user.verifiedAt
            ? <Badge variant='success' icon={<CircleCheck size={12} />}>Verified</Badge>
            : <Badge variant='error' icon={<CircleAlert size={12} />}>Not verified</Badge>,
    },
    {
        key: 'joined',
        header: 'Joined',
        sortKey: 'createdAt',
        sortLabels: ['Oldest first', 'Newest first'],
        skeleton: <Skeleton width={88} height={14} />,
        render: (user) => <span className='users-cell-muted'>{formatDate(user.createdAt)}</span>,
    },
    {
        key: 'actions',
        header: '',
        skeleton: null,
        className: 'content-table-actions',
        render: (user) => (
            <Link to={`/dashboard/users/${user.id}`} state={{ from }} className='users-edit' aria-label={`Edit ${user.name}`} title='Edit'>
                <Pencil size={16} />
            </Link>
        ),
    },
]

export default function Users() {

    const title = 'Users';

    const [searchParams, setSearchParams] = useSearchParams()
    const page = Math.min(Math.max(1, Math.floor(Number(searchParams.get('page')) || 1)), 1000000)
    const search = (searchParams.get('search') ?? '').trim().replace(/\s+/g, ' ').slice(0, 100)
    const sort = parseSort(searchParams.get('sort'))
    const sortParam = toSortParam(sort)

    const updateParams = (changes: { page?: number; search?: string; sort?: UsersSort }, replace = false) => {
        const next = new URLSearchParams(searchParams)
        const values = { page: page > 1 ? String(page) : '', search, sort: sortParam === DEFAULT_SORT ? '' : sortParam }

        if(changes.search !== undefined) values.search = changes.search.trim().replace(/\s+/g, ' ')
        if(changes.sort !== undefined) values.sort = changes.sort === DEFAULT_SORT ? '' : changes.sort
        values.page = changes.page && changes.page > 1 ? String(changes.page) : ''

        Object.entries(values).forEach(([key, value]) => value ? next.set(key, value) : next.delete(key))
        setSearchParams(next, { replace })
    }

    const [data, setData] = useState<PaginatedResponse<UserListItem> | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [loadError, setLoadError] = useState(false)

    useEffect(() => {
        let cancelled = false

        const loadUsers = async () => {
            setIsLoading(true)
            try {
                const response = await usersApi.getUsers({ page, limit: PAGE_SIZE, search: search || undefined, sort: sortParam })
                if(cancelled) return
                const { items, total, limit } = response.data
                if(items.length === 0 && total > 0) {
                    const lastPage = Math.ceil(total / limit)
                    setSearchParams((params) => {
                        const next = new URLSearchParams(params)
                        if(lastPage > 1) next.set('page', String(lastPage))
                        else next.delete('page')
                        return next
                    }, { replace: true })
                    return
                }
                setData(response.data)
                setLoadError(false)
            } catch {
                if(!cancelled) setLoadError(true)
            } finally {
                if(!cancelled) setIsLoading(false)
            }
        }

        loadUsers()
        return () => { cancelled = true }
    }, [page, search, sortParam, setSearchParams])

    const handlePageChange = (nextPage: number) => {
        updateParams({ page: nextPage })
    }

    const handleSearch = (value: string) => {
        updateParams({ search: value }, true)
    }

    const handleSortChange = (key: string, nextDirection?: ContentTableSort['direction']) => {
        const direction = nextDirection ?? (sort.key === key
            ? (sort.direction === 'asc' ? 'desc' : 'asc')
            : FIRST_DIRECTION[key] ?? 'asc')
        updateParams({ sort: toSortParam({ key, direction }) })
    }

    return (
        <>
            <title>{`${title} | ${SITE_NAME}`}</title>
            <div className='section-users'>
                <ContentBlock
                    title='All users'
                    description='Everyone who has an account.'
                    actions={
                        <SearchInput
                            value={search}
                            onSearch={handleSearch}
                            placeholder='Search by name or email'
                            label='Search users'
                        />
                    }
                    footer={data && data.total > 0 && (
                        <Pagination
                            page={page}
                            limit={data.limit}
                            total={data.total}
                            onPageChange={handlePageChange}
                            disabled={isLoading}
                        />
                    )}
                >
                    <ContentTable
                        columns={getColumns(searchParams.toString() ? `?${searchParams.toString()}` : '')}
                        rows={data?.items ?? []}
                        getRowKey={(user) => user.id}
                        isLoading={isLoading}
                        sort={sort}
                        onSortChange={handleSortChange}
                        emptyText={loadError ? 'Could not load users. Please reload the page.' : search ? `No users match "${search}".` : 'No users found.'}
                    />
                </ContentBlock>
            </div>
        </>
    )
}
