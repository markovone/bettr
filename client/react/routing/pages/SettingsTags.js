import { useEffect, useState } from 'react'
import { Icon } from '../../ui/Icon'

export default function SettingsTags ()
{
    const [ tags, setTags ] = useState([])
    const [ name, setName ] = useState('')
    const [ saving, setSaving ] = useState(false)
    const [ error, setError ] = useState('')

    useEffect(() => {
        fetch('/api/tags')
            .then(res => res.json())
            .then(data => setTags(Array.isArray(data) ? data : []))
            .catch(() => setError('Could not load tags'))
    }, [])

    const addTag = async (event) => {
        event.preventDefault()

        const trimmed = name.trim()

        if (!trimmed || saving) return

        setSaving(true)
        setError('')

        try {
            const res = await fetch('/api/tags', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: trimmed })
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.error || 'Could not add tag')
            }

            setTags(prev => [ ...prev, data ].sort((a, b) => a.name.localeCompare(b.name)))
            setName('')
        }
        catch (err) {
            setError(err.message)
        }
        finally {
            setSaving(false)
        }
    }

    return (
        <div className="tags-settings">
            <div className="tags-settings__list">
                { tags.map(tag => (
                    <span
                        key={ tag.id }
                        className="tags-settings__tag"
                        style={{ background: tag.color }}
                    >
                        { tag.name }
                    </span>
                )) }

                <form
                    className="tags-settings__form"
                    onSubmit={ addTag }
                >
                    <input
                        className="tags-settings__input"
                        type="text"
                        name="name"
                        placeholder="New tag"
                        aria-label="New tag"
                        value={ name }
                        onChange={ (e) => setName(e.target.value) }
                        disabled={ saving }
                    />

                    <button
                        className="button--new tags-settings__submit"
                        type="submit"
                        aria-label="Add tag"
                        title="Add tag"
                        disabled={ saving || !name.trim() }
                    >
                        <Icon fragment="plus" size={ 14 } style="white" />
                    </button>
                </form>
            </div>

            { error ? <p className="tags-settings__error">{ error }</p> : null }
        </div>
    )
}
