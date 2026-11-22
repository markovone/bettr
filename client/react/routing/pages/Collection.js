import { useLoaderData, useParams } from 'react-router'
import CollectionList from './CollectionList'
import CollectionItem from './CollectionItem'
import TagFilter from './TagFilter'
import { Icon } from '../../ui/Icon'
import { collections } from '../../../../server/src/db/data-app.js'

export default function ()
{
    const urlParams = useParams()
    const data = useLoaderData()
    const itemData = data.find(item => item.id === parseInt(urlParams.item_id))
    const collection = collections[urlParams.collection_name]

    return(
        <>
            <div className="layout-list">
                <div className="list-header c-flex-r">
                    <button
                        type="button"
                        className="button--new list-header__new"
                        aria-label="New item"
                        title="New item"
                    >
                        <Icon fragment="plus" size={ 14 } style="white" />
                    </button>

                    <h1>
                        { collection?.label || urlParams.collection_name }
                    </h1>
                </div>

                <TagFilter />

                <CollectionList data={ data } />

            </div>

            <div className="layout-item">

                <CollectionItem 
                    key={ itemData?.id }  
                    data={ itemData }
                    urlParams={ urlParams }
                />

            </div>
        </>
    )
}
