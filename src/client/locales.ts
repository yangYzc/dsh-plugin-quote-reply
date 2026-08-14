import type { LocaleDictOf } from '@deepseek-ai/dsh-client-ui-slots'

/**
 * Locale dictionaries for the quote-reply plugin.
 * Registered through the client locale service under the 'quote-reply'
 * namespace; the SlotMap-side LocaleNamespaceMap merge lives in slots.d.ts.
 */
export const NS = 'quote-reply' as const

export const dictionaries: Record<'zh' | 'en', LocaleDictOf<typeof NS>> = {
  zh: {
    quoteReply: '引用回复',
    newWindowReply: '新窗口回复',
    quotedSource: '引用自当前会话',
  },
  en: {
    quoteReply: 'Quote & reply',
    newWindowReply: 'Reply in new window',
    quotedSource: 'Quoted from this conversation',
  },
}
