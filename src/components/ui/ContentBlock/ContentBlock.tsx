import type { ReactNode } from 'react';

import './ContentBlock.scss';

interface ContentBlockProps {
    title?: string;
    description?: string;
    actions?: ReactNode;
    footer?: ReactNode;
    children?: ReactNode;
    className?: string;
}

export default function ContentBlock({ title, description, actions, footer, children, className }: ContentBlockProps) {

    return (
        <section className={`content-block ${className ?? ''}`}>
            {(title || description || actions) && (
                <div className={`content-block-header ${actions ? 'with-actions' : ''}`}>
                    <div className='content-block-heading'>
                        {title && <h3 className='content-block-title'>{title}</h3>}
                        {description && <p className='content-block-description'>{description}</p>}
                    </div>
                    {actions && <div className='content-block-actions'>{actions}</div>}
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
