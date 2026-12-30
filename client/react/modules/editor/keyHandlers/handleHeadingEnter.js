import { Transforms, Editor, Range, Node } from 'slate'
import { isHeading } from '../utils'


/**
 * Handles Enter key in a heading: the new block is a paragraph
 */
export const handleHeadingEnter = (editor, event) => {
	const { selection } = editor

	if (!selection || !Range.isCollapsed(selection)) {
		return false
	}

	const [headingMatch] = Editor.nodes(editor, {
		match: n => isHeading(n),
	})

	if (!headingMatch) {
		return false
	}

	const [headingNode, headingPath] = headingMatch

	event.preventDefault()

	// Empty heading: turn it into a paragraph instead of adding another block
	if (Node.string(headingNode) === '') {
		Transforms.setNodes(editor, { type: 'paragraph' }, { at: headingPath })
		return true
	}

	// Split the heading, then turn the new block into a paragraph
	Transforms.splitNodes(editor, { at: selection, always: true })

	Transforms.setNodes(
		editor,
		{ type: 'paragraph' },
		{ match: n => isHeading(n) }
	)

	return true
}
