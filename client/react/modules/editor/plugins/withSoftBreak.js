import { Transforms } from 'slate'

// Slate's default `insertSoftBreak` splits the block (same as Enter). Override it
// so Shift+Enter inserts a real newline inside the current block instead.
export const withSoftBreak = (editor) => {
	editor.insertSoftBreak = () => {
		Transforms.insertText(editor, '\n')
	}

	return editor
}
