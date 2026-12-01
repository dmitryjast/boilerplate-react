import type { ReactNode } from 'react';

import './ContentBlock.scss';

interface ContentBlockProps {
    title?: string;
    description?: string;
    footer?: ReactNode;
    children?: ReactNode;
    className?: string;
}

export default function ContentBlock({ title, description, footer, children, className }: ContentBlockProps) {

    return (
        <section className={`content-block ${className ?? ''}`}>
            {(title || description) && (
                <div className='content-block-header'>
                    {title && <h3 className='content-block-title'>{title}</h3>}
                    {description && <p className='content-block-description'>{description}</p>}
                </div>
            )}
            {children && (
                <div className='content-block-body'>{children}</div>
            )}
            {footer && (
                <div className='content-block-footer'>{footer}</div>
            )}
        </section>
    )
}
