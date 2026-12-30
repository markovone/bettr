import { useState } from 'react'
import Editor from '../../modules/editor/Editor'
import { useSave } from '../actions'
import { itemComponents } from './itemComponents'
import { collections } from '../../../../server/src/db/data-app.js'


export default function CollectionItem ({ urlParams, data })
{
    const collection = collections[urlParams.collection_name]
    const isNumericId = /^\d+$/.test(urlParams.item_id ?? '')
    const slug = isNumericId
        ? collection?.itemSlugs?.[data?.type]
        : urlParams.item_id
    const Component = slug ? itemComponents[slug] : null

    if (Component) {
        return <Component data={ data } urlParams={ urlParams } />
    }

    return <EditorItem urlParams={ urlParams } data={ data } />
}

function EditorItem ({ urlParams, data })
{
    const initialValue = data?.tree
		? JSON.parse(data.tree)
		: [{ id: '0', type: 'paragraph', children: [{ text: '' }] }]


	const [ title, setTitle ] = useState(data?.title || '')
	const [ tree, setTree ] = useState(initialValue)

	const saveItem = useSave()

    return(
        <div className="flex-r">
            <div className="collection-item">
                { data?.id && (
                    <input
                        className="collection-item__title"
                        type="text"
                        name="title"
                        placeholder="Title"
                        value={ title }
                        autoFocus={ !title }
                        onChange={ (e) => setTitle(e.target.value) }
                    />
                ) }

                <div className="collection-item__body">
                    <Editor
                        placeholder="Type something"
                        initialValue={ initialValue }
                        onChange={ setTree }
                    />
                </div>
            </div>

            { data?.id && (
                <div className="collection-item__toolbar">
                    <button 
                        className="button--" 
                        onClick={ () => saveItem(`/api/collection/${urlParams.collection_name}/${urlParams.item_id}`, { id: data?.id, title, tree }) }>
                        Save
                    </button>
                </div>
            ) }
        </div>
    )
}


