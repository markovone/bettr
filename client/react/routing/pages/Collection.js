import { useLoaderData, useParams } from 'react-router'
import CollectionList from './CollectionList'
import CollectionItemEditable from './CollectionItemEditable'
import TagFilter from './TagFilter'
import { itemComponents } from './itemComponents'
import { Icon } from '../../ui/Icon'
import { collections } from '../../../../server/src/db/data-app.js'

export default function ()
{
    const urlParams = useParams()
    const data = useLoaderData()
    const collection = collections[urlParams.collection_name]
    const numericId = /^\d+$/.test(urlParams.item_id ?? '')
        ? parseInt(urlParams.item_id)
        : null
    const slugType = Object.keys(collection?.itemSlugs || {})
        .find(type => collection.itemSlugs[type] === urlParams.item_id)
    const itemData = data.find(item =>
        numericId ? item.id === numericId : item.type === slugType
    )
    const slug = numericId
        ? collection?.itemSlugs?.[itemData?.type]
        : urlParams.item_id
        
    const ItemComponent = slug ? itemComponents[slug] : null

    return(
        <>
            <div className="layout-collection">
                <div className="list-header c-flex-r">
                    { collection?.defaultType && (
                        <button
                            type="button"
                            className="button--new list-header__new"
                            aria-label="New item"
                            title="New item"
                        >
                            <Icon fragment="plus" size={ 14 } style="white" />
                        </button>
                    ) }

                    <h1>
                        { collection?.label || urlParams.collection_name }
                    </h1>
                </div>

                { collection?.tags?.length ? <TagFilter /> : null }

                <CollectionList data={ data } />

            </div>

            { ItemComponent
                ? (
                    <div className="layout-item" key={ itemData?.id }>
                        <ItemComponent
                            data={ itemData }
                            urlParams={ urlParams }
                        />
                    </div>
                )
                : (
                    <CollectionItemEditable
                        key={ itemData?.id }
                        data={ itemData }
                        urlParams={ urlParams }
                    />
                )
            }
        </>
    )
}
