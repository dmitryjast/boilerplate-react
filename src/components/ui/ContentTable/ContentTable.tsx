import { useId, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';

import Skeleton from '../Skeleton/Skeleton';
import Select from '../Select/Select';

import './ContentTable.scss';

type SortDirection = 'asc' | 'desc';

export interface ContentTableColumn<T> {
    key: string;
    header: ReactNode;
    label?: string;
    render: (row: T) => ReactNode;
    skeleton?: ReactNode;
    sortKey?: string;
    sortLabels?: [asc: string, desc: string];
    primary?: boolean;
    className?: string;
}

export interface ContentTableSort {
    key: string;
    direction: SortDirection;
}

interface ContentTableProps<T> {
    columns: ContentTableColumn<T>[];
    rows: T[];
    getRowKey: (row: T) => string | number;
    emptyText?: ReactNode;
    isLoading?: boolean;
    skeletonRows?: number;
    sort?: ContentTableSort;
    onSortChange?: (key: string, direction?: SortDirection) => void;
    className?: string;
}

export default function ContentTable<T>({ columns, rows, getRowKey, emptyText = 'No data yet.', isLoading, skeletonRows = 5, sort, onSortChange, className }: ContentTableProps<T>) {

    const sortSelectId = useId()

    const getLabel = (column: ContentTableColumn<T>) => column.label ?? (typeof column.header === 'string' ? column.header : '')

    const getCellClass = (column: ContentTableColumn<T>) => [
        column.primary ? 'content-table-primary' : '',
        column.className ?? '',
    ].join(' ').trim() || undefined

    const sortOptions = onSortChange
        ? columns.filter((column) => column.sortKey).flatMap((column) => {
            const label = getLabel(column)
            const [ascLabel, descLabel] = column.sortLabels ?? [`${label}: ascending`, `${label}: descending`]
            return [
                { label: ascLabel, value: `${column.sortKey}:asc` },
                { label: descLabel, value: `${column.sortKey}:desc` },
            ]
        })
        : []

    return (
        <div className={`content-table ${isLoading ? 'loading' : ''} ${className ?? ''}`}>
            {sortOptions.length > 0 && (
                <div className='content-table-toolbar'>
                    <Select
                        id={sortSelectId}
                        label='Sort by'
                        items={sortOptions}
                        value={sort ? `${sort.key}:${sort.direction}` : ''}
                        onChange={(e) => {
                            const [key, direction] = e.target.value.split(':')
                            onSortChange?.(key, direction as SortDirection)
                        }}
                    />
                </div>
            )}
            <table aria-busy={isLoading}>
                <thead>
                    <tr>
                        {columns.map((column) => {
                            const isSortable = !!column.sortKey && !!onSortChange
                            const isSorted = isSortable && sort?.key === column.sortKey
                            const SortIcon = !isSorted ? ChevronsUpDown : sort?.direction === 'asc' ? ArrowUp : ArrowDown

                            return (
                                <th
                                    key={column.key}
                                    className={column.className}
                                    aria-sort={isSorted ? (sort?.direction === 'asc' ? 'ascending' : 'descending') : undefined}
                                >
                                    {isSortable ? (
                                        <button
                                            type='button'
                                            className={`content-table-sort ${isSorted ? 'active' : ''}`}
                                            onClick={() => onSortChange?.(column.sortKey!)}
                                        >
                                            {column.header}
                                            <SortIcon size={14} />
                                        </button>
                                    ) : column.header}
                                </th>
                            )
                        })}
                    </tr>
                </thead>
                <tbody>
                    {rows.length === 0 && isLoading ? (
                        Array.from({ length: skeletonRows }, (_, index) => (
                            <tr key={index} className='content-table-skeleton'>
                                {columns.map((column) => (
                                    <td key={column.key} className={getCellClass(column)} data-label={getLabel(column)}>
                                        {column.skeleton !== undefined ? column.skeleton : <Skeleton width='60%' height={14} />}
                                    </td>
                                ))}
                            </tr>
                        ))
                    ) : rows.length === 0 ? (
                        <tr className='content-table-empty-row'>
                            <td colSpan={columns.length} className='content-table-empty'>{emptyText}</td>
                        </tr>
                    ) : rows.map((row) => (
                        <tr key={getRowKey(row)}>
                            {columns.map((column) => (
                                <td key={column.key} className={getCellClass(column)} data-label={getLabel(column)}>
                                    {column.render(row)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
