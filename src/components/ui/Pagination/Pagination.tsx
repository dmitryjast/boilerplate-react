import { ChevronLeft, ChevronRight } from 'lucide-react';

import Button from '../Button/Button';

import './Pagination.scss';

interface PaginationProps {
    page: number;
    limit: number;
    total: number;
    onPageChange: (page: number) => void;
    disabled?: boolean;
    className?: string;
}

export default function Pagination({ page, limit, total, onPageChange, disabled, className }: PaginationProps) {

    const pageCount = Math.max(1, Math.ceil(total / limit))
    const from = total === 0 ? 0 : (page - 1) * limit + 1
    const to = Math.min(page * limit, total)

    return (
        <div className={`pagination ${className ?? ''}`}>
            <p className='pagination-info'>
                {total === 0 ? 'No results' : `Showing ${from}–${to} of ${total}`}
            </p>
            <div className='pagination-actions'>
                <Button
                    type='button'
                    variant='secondary'
                    aria-label='Previous page'
                    onClick={() => onPageChange(page - 1)}
                    disabled={disabled || page <= 1}
                >
                    <ChevronLeft size={16} />
                </Button>
                <span className='pagination-page'>Page {Math.min(page, pageCount)} of {pageCount}</span>
                <Button
                    type='button'
                    variant='secondary'
                    aria-label='Next page'
                    onClick={() => onPageChange(page + 1)}
                    disabled={disabled || page >= pageCount}
                >
                    <ChevronRight size={16} />
                </Button>
            </div>
        </div>
    )
}
