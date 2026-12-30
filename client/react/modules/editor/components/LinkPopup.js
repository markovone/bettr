import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useSlate, ReactEditor } from 'slate-react'
import { useLinkPopup } from '../LinkPopupContext'
import { applyLink } from '../utils'

export default function LinkPopup()
{
    const editor = useSlate()
    const { linkPopup, setLinkPopup } = useLinkPopup()
    const [ prevLinkPopup, setPrevLinkPopup ] = useState(linkPopup)
    const [ text, setText ] = useState('')
    const [ url, setUrl ] = useState('')
    const [ description, setDescription ] = useState('')
    const [ error, setError ] = useState('')
    const [ size, setSize ] = useState({ width: 0, height: 0 })
    const popupRef = useRef(null)
    const urlRef = useRef(null)

    // Reset the draft fields before the popup renders so the inputs are
    // already populated when the focus/measure effects run.
    if (linkPopup !== prevLinkPopup) {
        setPrevLinkPopup(linkPopup)

        if (linkPopup) {
            setText(linkPopup.text)
            setUrl(linkPopup.url)
            setDescription('')
            setError('')
        }
    }

    useEffect(() => {
        if (!linkPopup) return

        urlRef.current?.focus()
        urlRef.current?.select()
    }, [ linkPopup ])

    useLayoutEffect(() => {
        if (!linkPopup) return

        const el = popupRef.current
        if (!el) return

        const measure = () => {
            setSize({ width: el.offsetWidth, height: el.offsetHeight })
        }

        measure()

        const observer = new ResizeObserver(measure)
        observer.observe(el)

        return () => observer.disconnect()
    }, [ linkPopup ])

    useEffect(() => {
        if (!linkPopup) return

        const handleMouseDown = (event) => {
            if (!popupRef.current?.contains(event.target)) {
                setLinkPopup(null)
            }
        }

        // Defer adding the listener until after the opening mousedown finishes,
        // otherwise it sees the same event and closes the popup immediately.
        const timer = setTimeout(() => {
            document.addEventListener('mousedown', handleMouseDown)
        }, 0)

        return () => {
            clearTimeout(timer)
            document.removeEventListener('mousedown', handleMouseDown)
        }
    }, [ linkPopup, setLinkPopup ])

    if (!linkPopup) {
        return null
    }

    const close = () => setLinkPopup(null)

    const handleSubmit = (event) => {
        event.preventDefault()

        const trimmedUrl = url.trim()

        if (!trimmedUrl) {
            setError('URL is required')
            return
        }

        const finalText = text.trim() || trimmedUrl

        applyLink(editor, linkPopup, {
            text: finalText,
            url: trimmedUrl,
        })

        close()
        ReactEditor.focus(editor)
    }

    const handleKeyDown = (event) => {
        if (event.key === 'Escape') {
            event.preventDefault()
            close()
            ReactEditor.focus(editor)
        }
    }

    const { position, label } = linkPopup
    const estimatedWidth = size.width || 300
    const estimatedHeight = size.height || 160
    // Nudge the popup 1.5 * --bs (6px) left/up from the selection anchor.
    const offset = 6
    const left = Math.max(8, Math.min(position.left - offset, window.innerWidth - estimatedWidth - 12))
    const cardTop = label ? position.top - label.height - offset : position.top - offset
    const top = Math.max(8, Math.min(cardTop, window.innerHeight - estimatedHeight))

    return (
        <div
            className="link-popup-wrapper"
            style={{ left, top }}
        >
            <form
                ref={ popupRef }
                className="link-popup"
                onSubmit={ handleSubmit }
                onKeyDown={ handleKeyDown }
            >
                <header className="link-popup__header">
                    <div className="link-popup__content">
                        { linkPopup.text || 'Content' }
                    </div>
                    <div className="link-popup__check-wrapper">
                        <button
                            type="submit"
                            className="link-popup__check"
                            aria-label="Check"
                        >
                            <img
                                className="link-popup__check-icon"
                                src="/img/link-popup/check.svg"
                                alt=""
                                aria-hidden="true"
                            />
                        </button>
                    </div>
                </header>

                <div className="link-popup__wrapper">
                    <div className="link-popup__line">
                        <div className="link-popup__field link-popup__field--title">
                            <input
                                className="link-popup__input"
                                type="text"
                                value={ text }
                                placeholder="Title"
                                aria-label="Link text"
                                size={ 1 }
                                spellCheck={ false }
                                autoComplete="off"
                                onChange={ (e) => setText(e.target.value) }
                            />
                            <span className="link-popup__mirror" aria-hidden="true">
                                { text || 'Title' }
                            </span>
                        </div>

                        <div className="link-popup__field link-popup__field--url">
                            <input
                                ref={ urlRef }
                                className="link-popup__input"
                                type="text"
                                value={ url }
                                placeholder="URL"
                                aria-label="Link URL"
                                size={ 1 }
                                spellCheck={ false }
                                autoComplete="off"
                                onChange={ (e) => {
                                    setUrl(e.target.value)
                                    setError('')
                                } }
                            />
                            <span className="link-popup__mirror" aria-hidden="true">
                                { url || 'URL' }
                            </span>
                        </div>
                    </div>

                    <input
                        className="link-popup__description"
                        type="checkbox"
                        aria-label="Show description"
                        defaultChecked
                    />

                    <div className="link-popup__description-content">
                        <textarea
                            className="link-popup__textarea"
                            value={ description }
                            placeholder="Description here..."
                            aria-label="Link description"
                            rows={ 1 }
                            spellCheck={ false }
                            onChange={ (e) => setDescription(e.target.value) }
                        />
                        <div className="link-popup__description-mirror" aria-hidden="true">
                            { (description || 'Description here...') + '\u200B' }
                        </div>
                    </div>
                </div>

                { error ? <div className="link-popup__error">{ error }</div> : null }
            </form>
        </div>
    )
}
