import { useState } from 'react'
import Editor, { EditorProvider } from '../../modules/editor/Editor'
import Toolbar from '../../modules/editor/components/Toolbar'
import { useSave } from '../actions'

export default function CollectionItemEditable ({ urlParams, data })
{
    const initialValue = data?.tree
		? JSON.parse(data.tree)
		: [{ id: '0', type: 'paragraph', children: [{ text: '' }] }]


	const [ title, setTitle ] = useState(data?.title || '')
	const [ tree, setTree ] = useState(initialValue)

	const saveItem = useSave()

    return(
        <EditorProvider initialValue={ initialValue } onChange={ setTree }>
            <div className="layout-item">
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
                        <Editor />
                    </div>
                </div>
            </div>

            <div className="collection-item__toolbar">
                { data?.id && (
                    <button 
                        className="button--" 
                        onClick={ () => saveItem(`/api/collection/${urlParams.collection_name}/${urlParams.item_id}`, { id: data?.id, title, tree }) }>
                        Save
                    </button>
                ) }

                <Toolbar />
            </div>
        </EditorProvider>
    )
}
