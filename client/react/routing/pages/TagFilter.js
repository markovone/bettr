import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import Select from '../../ui/Select'
import { Icon } from '../../ui/Icon'

const FALLBACK_COLOR = '#7e7eff'

const parseTags = (value) =>
    (value || '').split(',').map(t => t.trim()).filter(Boolean)

export default function TagFilter ()
{
    const [ searchParams, setSearchParams ] = useSearchParams()
    const [ allTags, setAllTags ] = useState([])

    const selected = parseTags(searchParams.get('tags'))
    const colors = Object.fromEntries(allTags.map(tag => [ tag.name, tag.color ]))

    useEffect(() => {
        fetch('/api/tags')
            .then(res => res.json())
            .then(setAllTags)
            .catch(() => {})
    }, [])

    const apply = (tags) => {
        setSearchParams(tags.length ? { tags: tags.join(',') } : {})
    }

    const addTag = (name) => {
        if (!name || selected.includes(name)) return

        apply([ ...selected, name ])
    }

    const removeTag = (name) => {
        apply(selected.filter(t => t !== name))
    }

    const available = allTags.filter(tag => !selected.includes(tag.name))
    const options = available.map(tag => ({ value: tag.name, label: tag.name }))

    return (
        <div className="tags">
            <div className="tags__row">
                <div className="tags__chips">
                    { selected.map(name => (
                        <button
                            key={ name }
                            type="button"
                            className="tags__chip"
                            style={{ background: colors[name] || FALLBACK_COLOR }}
                            onClick={ () => removeTag(name) }
                        >
                            <span>{ name }</span>
                            <Icon fragment="close" size={ 8 } style="black" />
                        </button>
                    )) }
                </div>

                <Select
                    optionIcon="plus"
                    value={ null }
                    options={ options }
                    onChange={ (value) => addTag(value) }
                    placeholder={ selected.length ? 'Add tag' : 'All tags' }
                />
            </div>
        </div>
    )
}
