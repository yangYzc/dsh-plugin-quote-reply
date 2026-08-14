/**
 * Module-level text-selection store (划词).
 *
 * The DSH conversation view exposes no selection API, so the plugin listens to
 * the DOM `selectionchange` / `mouseup` events itself. Every mounted toolbar
 * seat subscribes through this single store; the store is a plain
 * external store usable with `useSyncExternalStore`.
 */

export interface SelectionSnapshot {
  /** The selected plain text, trimmed. */
  text: string
  /** Viewport coordinates of the selection's bounding rect (toolbar anchor). */
  x: number
  y: number
  width: number
  /** Message identity when the selection can be attributed (best-effort). */
  messageId?: string
}

type Listener = () => void

const listeners = new Set<Listener>()
let snapshot: SelectionSnapshot | null = null

function emit(): void {
  for (const fn of listeners) fn()
}

export function subscribe(fn: Listener): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function getSnapshot(): SelectionSnapshot | null {
  return snapshot
}

/** Clear the stored selection (and the browser's, when one exists). */
export function clearSelection(): void {
  const sel = window.getSelection()
  if (sel && !sel.isCollapsed) sel.removeAllRanges()
  if (snapshot !== null) {
    snapshot = null
    emit()
  }
}

/** True when the selection anchor lives inside an editable field (typing area). */
function insideEditable(node: Node | null): boolean {
  if (!node) return false
  if (node instanceof Element) {
    const tag = node.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA') return true
    if ((node as HTMLElement).isContentEditable) return true
  }
  return node.parentNode ? insideEditable(node.parentNode) : false
}

function readSelection(): void {
  const sel = window.getSelection()
  if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
    if (snapshot !== null) {
      snapshot = null
      emit()
    }
    return
  }
  const anchor = sel.anchorNode
  if (insideEditable(anchor)) {
    if (snapshot !== null) {
      snapshot = null
      emit()
    }
    return
  }
  const text = sel.toString().trim()
  if (!text) {
    if (snapshot !== null) {
      snapshot = null
      emit()
    }
    return
  }
  const rect = sel.getRangeAt(0).getBoundingClientRect()
  const next: SelectionSnapshot = {
    text,
    x: rect.left,
    y: rect.bottom,
    width: rect.width,
  }
  if (
    snapshot &&
    snapshot.text === next.text &&
    snapshot.x === next.x &&
    snapshot.y === next.y
  ) {
    return
  }
  snapshot = next
  emit()
}

let installed = false

/** Attach the DOM listeners exactly once (called from the client plugin apply). */
export function installSelectionListener(): void {
  if (installed) return
  installed = true
  document.addEventListener('selectionchange', readSelection, { passive: true })
  document.addEventListener('mouseup', readSelection, { passive: true })
  document.addEventListener('keyup', readSelection, { passive: true })
}
