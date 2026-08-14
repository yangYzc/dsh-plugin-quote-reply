/**
 * SlotMap / LocaleNamespaceMap declaration merging for this plugin.
 *
 * The target slot `conversation.input.dock` is declared and typed by
 * ui-conversation; this package only contributes an entry, so no SlotMap
 * merge lives here. The locale namespace merge is required for the typed `t`
 * seat at the register site.
 */
declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    'quote-reply':
      | 'quoteReply'
      | 'newWindowReply'
      | 'quotedSource'
  }
}

export {}
