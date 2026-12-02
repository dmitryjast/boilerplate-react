import { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';

import './SearchInput.scss';

interface SearchInputProps {
    value: string;
    onSearch: (value: string) => void;
    placeholder?: string;
    label?: string;
    delay?: number;
    className?: string;
}

export default function SearchInput({ value, onSearch, placeholder = 'Search...', label = 'Search', delay = 300, className }: SearchInputProps) {

    const [text, setText] = useState(value)
    const [prevValue, setPrevValue] = useState(value)
    const onSearchRef = useRef(onSearch)

    if(value !== prevValue) {
        setPrevValue(value)
        setText(value)
    }

    useEffect(() => {
        onSearchRef.current = onSearch
    }, [onSearch])

    useEffect(() => {
        if(text === value) return
        const timeout = setTimeout(() => onSearchRef.current(text), delay)
        return () => clearTimeout(timeout)
    }, [text, value, delay])

    const handleClear = () => {
        setText('')
        onSearchRef.current('')
    }

    return (
        <div className={`input-wrapper search-input ${className ?? ''}`} role='search'>
            <Search size={16} className='search-input-icon' />
            <input
                type='search'
                value={text}
                placeholder={placeholder}
                aria-label={label}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                    if(e.key === 'Escape' && text) handleClear()
                }}
            />
            {text && (
                <button type='button' className='search-input-clear' aria-label='Clear search' onClick={handleClear}>
                    <X size={16} />
                </button>
            )}
        </div>
    )
}
