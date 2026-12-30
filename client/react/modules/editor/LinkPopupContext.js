import { createContext, useContext } from 'react'

export const LinkPopupContext = createContext(null)

export const useLinkPopup = () => useContext(LinkPopupContext)
