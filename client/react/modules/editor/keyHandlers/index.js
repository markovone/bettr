import { handleListTab } from './handleListTab'
import { handleListEnter } from './handleListEnter'
import { handleListBackspace } from './handleListBackspace'
import { handleHeadingEnter } from './handleHeadingEnter'


/**
 * Main key handler that delegates to specific handlers
 */
export const handleKeyDown = (editor, event) => {
	if (event.key === 'Tab') {
		if (handleListTab(editor, event)) {
			return
		}
	}

	// Plain Enter only — Shift+Enter is Slate's soft break (insertLineBreak)
	const isPlainEnter = event.key === 'Enter'
		&& !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey

	if (isPlainEnter) {
		if (handleListEnter(editor, event)) {
			return
		}

		if (handleHeadingEnter(editor, event)) {
			return
		}
	}

	if (event.key === 'Backspace') {
		if (handleListBackspace(editor, event)) {
			return
		}
	}
}

// Export individual handlers for direct use if needed
export { handleListTab, handleListEnter, handleListBackspace, handleHeadingEnter }
