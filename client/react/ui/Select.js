import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'

export default function Select ({ options, value, onChange, placeholder, optionIcon })
{
    const [ open, setOpen ] = useState(false)
    const rootRef = useRef()

    useEffect(() => {
        if (!open) return

        const onMouseDown = (e) => {
            if (rootRef.current && !rootRef.current.contains(e.target)) {
                setOpen(false)
            }
        }

        const onKeyDown = (e) => {
            if (e.key === 'Escape') setOpen(false)
        }

        document.addEventListener('mousedown', onMouseDown)
        document.addEventListener('keydown', onKeyDown)

        return () => {
            document.removeEventListener('mousedown', onMouseDown)
            document.removeEventListener('keydown', onKeyDown)
        }
    }, [ open ])

    const selectedOption = options.find(opt => opt.value === value)

    return (
        <div className="select" ref={ rootRef }>
            <button
                type="button"
                className="select__control"
                onClick={ () => setOpen(!open) }
                aria-haspopup="listbox"
                aria-expanded={ open }
            >
                <span className="select__value">{ selectedOption ? selectedOption.label : placeholder }</span>
                <Icon fragment="arrow-down" size={ 12 } />
            </button>

            { open && (
                <div className="select__menu" role="listbox">
                    { options.map(opt => (
                        <button
                            key={ opt.value }
                            type="button"
                            className="select__option"
                            role="option"
                            aria-selected={ opt.value === value }
                            onClick={ () => { onChange(opt.value); setOpen(false) } }
                        >
                            <span className="select__label">{ opt.label }</span>
                            { optionIcon && <Icon fragment={ optionIcon } size={ 8 } /> }
                        </button>
                    )) }
                </div>
            ) }
        </div>
    )
}
