import { NavLink } from 'react-router'
import { useParams } from 'react-router'

export default function ({ data })
{

    const urlParams = useParams()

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
                            to={ `/${urlParams.collection_name}/${item.id}` }
                        >
                            { item.title || 'Untitled' }
                        </NavLink>
                    </li>
                )) }
            </ul>
        </div>
    )
}
