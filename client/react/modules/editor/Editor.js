import { useMemo, useCallback, useState } from 'react'
import { createEditor } from 'slate'
import { Slate, Editable, useSlateStatic, withReact } from 'slate-react'
import { renderElement, renderLeaf } from './renderers'
import { withLinks } from './plugins/withLinks'
import { withLists } from './plugins/withLists'
import { withSoftBreak } from './plugins/withSoftBreak'
import { handleKeyDown as handleEditorKeyDown } from './keyHandlers'
import { LinkPopupContext } from './LinkPopupContext'
import LinkPopup from './components/LinkPopup'


export function EditorProvider({ initialValue, onChange, children }) {
	const editor = useMemo(() => withLists(withSoftBreak(withLinks(withReact(createEditor())))), [])
	const [ linkPopup, setLinkPopup ] = useState(null)

	const handleChange = useCallback((value) => {
		// Call parent's onChange with the new value
		onChange?.(value)
	}, [onChange])

	return (
		<Slate editor={ editor } initialValue={ initialValue } onChange={ handleChange }>
			<LinkPopupContext.Provider value={{ linkPopup, setLinkPopup }}>
				{ children }
				<LinkPopup />
			</LinkPopupContext.Provider>
		</Slate>
	)
}

export default function Editor() {
	const editor = useSlateStatic()

	const handleKeyDown = useCallback((event) => {
		handleEditorKeyDown(editor, event)
	}, [editor])

	return (
		<Editable
			renderElement={ renderElement }
			renderLeaf={ renderLeaf }
			placeholder="Start typing..."
			onKeyDown={ handleKeyDown }
		/>
	)
}
