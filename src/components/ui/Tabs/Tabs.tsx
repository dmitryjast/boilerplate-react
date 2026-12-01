import { useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';

import './Tabs.scss';

interface TabItem {
    label: string;
    to: string;
    icon?: ReactNode;
    end?: boolean;
}

interface TabsProps {
    items: TabItem[];
    className?: string;
}

export default function Tabs({ items, className }: TabsProps) {

    const navRef = useRef<HTMLElement>(null)
    const { pathname } = useLocation()

    useEffect(() => {
        const nav = navRef.current
        const active = nav?.querySelector<HTMLElement>('a.active')
        if(!nav || !active) return

        const navRect = nav.getBoundingClientRect()
        const activeRect = active.getBoundingClientRect()
        nav.scrollLeft += (activeRect.left + activeRect.width / 2) - (navRect.left + navRect.width / 2)
    }, [pathname])

    return (
        <nav ref={navRef} className={`tabs ${className ?? ''}`}>
            <ul>
                {items.map((item) => (
                    <li key={item.to}>
                        <NavLink to={item.to} end={item.end}>
                            {item.icon}
                            <span>{item.label}</span>
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    )
}
