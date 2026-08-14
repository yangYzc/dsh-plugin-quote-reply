/**
 * SelectionToolbar — the floating action bar shown after 划词 (text
 * selection) inside a conversation.
 *
 * Mounted into the `conversation.input.dock` slot (one seat per session);
 * the toolbar itself renders through a portal at the selection's viewport
 * coordinates. A module-level claim (ownerId) guarantees exactly one toolbar
 * on screen even when several session seats are mounted.
 */
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import type { ReactNode } from 'react'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { clearSelection, getSnapshot, subscribe } from './selection-store.js'
import type { SelectionSnapshot } from './selection-store.js'

/** Full props: input-dock owner share + session standard kit + locale seat. */
export type SelectionToolbarProps =
  PropsRuntime<'conversation.input.dock'>
  & PropsLocale<'quote-reply'>
  & {
    /** Create a fresh session, open it, and prefill the quote. */
    openReplyWindow: (quote: string) => Promise<void>
  }

/** Turn arbitrary selected text into a markdown blockquote. */
export function toQuote(text: string): string {
  const lines = text
    .split(/\r?\n/)
    .map((line) => (line.length > 0 ? `> ${line}` : '>'))
  return lines.join('\n')
}

let toolbarOwner: symbol | null = null

export function SelectionToolbar({
  input,
  inputActions,
  openReplyWindow,
  t,
}: SelectionToolbarProps) {
  const selection = useSyncExternalStore<SelectionSnapshot | null>(subscribe, getSnapshot)
  const owner = useRef<symbol | null>(null)

  // Claim the single on-screen toolbar; release on unmount.
  useEffect(() => {
    if (toolbarOwner === null) {
      const id = Symbol('quote-reply-toolbar')
      owner.current = id
      toolbarOwner = id
    }
    return () => {
      if (owner.current !== null && toolbarOwner === owner.current) {
        toolbarOwner = null
      }
      owner.current = null
    }
  }, [])

  if (selection === null || owner.current === null || toolbarOwner !== owner.current) {
    return null
  }

  const { text, x, y } = selection

  const quoteIntoComposer = (): void => {
    const quote = toQuote(text)
    const draft = input.draft
    const next = draft.length > 0 ? `${draft.replace(/\s+$/, '')}\n\n${quote}\n` : `${quote}\n`
    inputActions.setDraft(next)
    clearSelection()
  }

  const replyInNewWindow = (): void => {
    void openReplyWindow(toQuote(text))
    clearSelection()
  }

  const style: React.CSSProperties = {
    position: 'fixed',
    left: Math.min(x, window.innerWidth - 260),
    top: Math.min(y + 8, window.innerHeight - 44),
    zIndex: 2147483000,
    display: 'flex',
    gap: 6,
    padding: 5,
    borderRadius: 9,
    background: '#232936',
    color: '#e6e9ef',
    border: '1px solid rgba(255, 255, 255, 0.18)',
    boxShadow: '0 4px 18px rgba(0, 0, 0, 0.45)',
  }

  const buttonStyle: React.CSSProperties = {
    border: '1px solid rgba(255, 255, 255, 0.22)',
    background: 'rgba(255, 255, 255, 0.07)',
    color: '#e6e9ef',
    borderRadius: 6,
    padding: '4px 12px',
    fontSize: 12,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  }

  const toolbar: ReactNode = (
    <div role="toolbar" aria-label="quote-reply" style={style}>
      <button type="button" style={buttonStyle} onClick={quoteIntoComposer}>
        {t('quoteReply')}
      </button>
      <button type="button" style={buttonStyle} onClick={replyInNewWindow}>
        {t('newWindowReply')}
      </button>
    </div>
  )

  return createPortal(toolbar, document.body)
}
