import { Editor, Transforms, Element, Range, Path, Node, Point } from 'slate'
import { ReactEditor } from 'slate-react'

export const isMarkActive = (editor, format) => {
    const marks = Editor.marks(editor)
    return marks ? marks[format] === true : false
}

export const toggleMark = (editor, format) => {
    const isActive = isMarkActive(editor, format)

    if (isActive) {
        Editor.removeMark(editor, format)
    } else {
        Editor.addMark(editor, format, true)
    }
}

export const isHeading = (node) =>
    Element.isElement(node) && node.type?.startsWith('heading-')

export const isBlockActive = (editor, format) => {
    const [match] = Editor.nodes(editor, {
        match: n => n.type === format,
    })
    return !!match
}

export const toggleBlock = (editor, format) => {
    const isActive = isBlockActive(editor, format)

    Transforms.setNodes(
        editor,
        { type: isActive ? 'paragraph' : format },
        { match: n => Element.isElement(n) && Editor.isBlock(editor, n) }
    )
}

export const getActiveLink = (editor) => {
    const [link] = Editor.nodes(editor, {
        match: n => Element.isElement(n) && n.type === 'link',
    })
    return link || null
}

export const isLinkActive = (editor) => !!getActiveLink(editor)

export const unwrapLink = (editor) => {
    Transforms.unwrapNodes(editor, {
        match: n => Element.isElement(n) && n.type === 'link',
    })
}

export const getLinkPopupData = (editor) => {
    const { selection } = editor

    if (!selection) {
        return null
    }

    const activeLink = getActiveLink(editor)
    const range = {
        anchor: { path: [ ...selection.anchor.path ], offset: selection.anchor.offset },
        focus: { path: [ ...selection.focus.path ], offset: selection.focus.offset },
    }

    let text = ''
    let url = ''
    let linkPath = null

    if (activeLink) {
        const [ linkNode, path ] = activeLink
        text = Node.string(linkNode)
        url = linkNode.url || ''
        linkPath = path
    } else {
        text = Editor.string(editor, selection)
    }

    const anchorRange = activeLink ? Editor.range(editor, linkPath) : selection

    let rect = null
    try {
        rect = ReactEditor.toDOMRange(editor, anchorRange).getBoundingClientRect()
    } catch (error) {
        rect = null
    }

    const label = rect && text ? {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
    } : null

    return {
        mode: linkPath ? 'edit' : 'create',
        text,
        url,
        range,
        linkPath,
        position: label ? {
            left: label.left,
            top: label.top + label.height,
        } : {
            left: rect ? rect.left : 0,
            top: rect ? rect.bottom + 6 : 0,
        },
        label,
    }
}

export const applyLink = (editor, popup, { text, url }) => {
    const title = text
    const link = {
        type: 'link',
        url,
        title,
        children: [ { text } ],
    }

    if (popup.linkPath) {
        if (text !== popup.text) {
            const range = Editor.range(editor, popup.linkPath)
            Transforms.insertNodes(editor, link, { at: range, select: true })
        } else {
            Transforms.setNodes(editor, { url, title }, { at: popup.linkPath })
        }

        return
    }

    if (text !== popup.text) {
        Transforms.insertNodes(editor, link, { at: popup.range, select: true })
        return
    }

    if (Range.isCollapsed(popup.range)) {
        Transforms.select(editor, popup.range)
        Transforms.insertNodes(editor, link, { select: true })
        return
    }

    Transforms.select(editor, popup.range)
    Transforms.wrapNodes(
        editor,
        { type: 'link', url, title, children: [] },
        { split: true }
    )
    Transforms.collapse(editor, { edge: 'end' })
}

export const removeLink = (editor, popup) => {
    if (!popup.linkPath) {
        return
    }

    Transforms.unwrapNodes(editor, {
        at: popup.linkPath,
        match: n => Element.isElement(n) && n.type === 'link',
        split: true,
    })
}

export const getCurrentBlockType = (editor) => {
    const { selection } = editor

    if (!selection) return 'paragraph'

    const [match] = Editor.nodes(editor, {
        match: n => Element.isElement(n) && Editor.isBlock(editor, n),
    })

    return match ? match[0].type : 'paragraph'
}

export const setBlockType = (editor, blockType) => {
    Transforms.setNodes(
        editor,
        { type: blockType },
        { match: n => Element.isElement(n) && Editor.isBlock(editor, n) }
    )
}

export const isListActive = (editor, format = 'bulleted-list') => {
    const [match] = Editor.nodes(editor, {
        match: n => Element.isElement(n) && n.type === format,
    })
    return !!match
}

export const toggleList = (editor, format = 'bulleted-list') => {
    const isActive = isListActive(editor, format)

    if (isActive) {
        // Unwrap the list
        // split: true allows partial unwrapping of selected items only
        Transforms.unwrapNodes(editor, {
            match: n => Element.isElement(n) && n.type === format,
            split: true,
        })

        // Unwrap list-item-content wrappers
        Transforms.unwrapNodes(editor, {
            match: n => Element.isElement(n) && n.type === 'list-item-content',
            split: true,
        })

        // Convert list items back to paragraphs
        Transforms.setNodes(
            editor,
            { type: 'paragraph' },
            { match: n => Element.isElement(n) && n.type === 'list-item' }
        )
    } else {
        // Convert current blocks to list items (only top-level blocks, not nested ones)
        Transforms.setNodes(
            editor,
            { type: 'list-item' },
            { match: n => Element.isElement(n) && Editor.isBlock(editor, n) && n.type !== 'list-item-content' }
        )
        // Wrap in list container
        const listNode = { type: format, children: [] }
        Transforms.wrapNodes(editor, listNode, {
            match: n => Element.isElement(n) && n.type === 'list-item',
        })
    }
}