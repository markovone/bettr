import { NavLink } from 'react-router'
import { useParams } from 'react-router'
import { collections } from '../../../../server/src/db/data-app.js'

export default function ({ data })
{

    const urlParams = useParams()
    const collectionName = urlParams.collection_name || ''
    const collection = collections[collectionName]

    const getPath = (item) => {
        const slug = collection?.itemSlugs?.[item.type]

        return `/${ collectionName }/${ slug || item.id }`
    }

    return(
        <div className="list">
            <ul>
                { data && data.map((item) => (
                    <li
                        key={ item.id }
                        className="list__item"
                    >
                        <NavLink
                            className="list__item__title"
                            to={ getPath(item) }
                        >
                            { item.title || 'Untitled' }
                        </NavLink>
                    </li>
                )) }
            </ul>
        </div>
    )
}
