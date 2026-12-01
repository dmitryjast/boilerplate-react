import type { ComponentProps } from 'react';

import './Switch.scss';

type SwitchProps = Omit<ComponentProps<'input'>, 'type'>

export default function Switch({ className, disabled, ...props }: SwitchProps) {
    return (
        <label className={`switch ${disabled ? 'disabled' : ''} ${className ?? ''}`}>
            <input
                type='checkbox'
                role='switch'
                disabled={disabled}
                {...props}
            />
            <span className='switch-track'>
                <span className='switch-thumb' />
            </span>
        </label>
    )
}
