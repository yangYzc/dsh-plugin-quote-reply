/**
 * dsh-plugin-quote-reply — browser half (client surface plugin).
 *
 * Feature: 划词 (text selection) inside a conversation, then
 *   1. 引用回复 — insert the quote into this session's composer;
 *   2. 新窗口回复 — create + open a fresh session prefilled with the quote.
 *
 * Discovery: package.json `dsh.client` points the web loader at this entry
 * (exports["./client"]). The host half (src/index.ts) exists only so the
 * plugin shows up in the Cordis loader.
 */
import type { ClientContext, SessionRuntime } from '@deepseek-ai/dsh-client-runtime/client'
// Pull the ui-conversation declaration merges into the program: the SlotMap
// entry for 'conversation.input.dock', the useInput/inputActions standard kit,
// and the `ctx.conversation` service face.
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
// The `ctx.locale` service face (LocaleRuntime) from the client locale plugin.
import type {} from '@deepseek-ai/dsh-client-locale/client'
import { installSelectionListener } from './selection-store.js'
import { SelectionToolbar } from './SelectionToolbar.js'
import { dictionaries, NS } from './locales.js'

export const name = 'dsh-plugin-quote-reply'

/** Required services (cordis inject order). */
export const inject = ['slots', 'locale', 'sessions', 'conversation']

export function apply(ctx: ClientContext) {
  // One document-level listener set for the whole page; idempotent.
  installSelectionListener()

  ctx.effect(() => ctx.locale.register(NS, dictionaries), 'quote-reply: dictionaries')

  ctx.slots.inject('conversation.input.dock', () =>
    ctx.slots.register(
      {
        name: 'conversation.input.dock',
        id: 'quote-reply',
        order: 100,
        locale: NS,
        inject: () => ({
          openReplyWindow: async (quote: string): Promise<void> => {
            try {
              // ISessions intentionally hides create; the concrete runtime exposes it.
              const runtime = ctx.sessions as SessionRuntime
              const id = await runtime.create({})
              ctx.sessions.open(id)
              const binding = ctx.sessions.binding(id)
              if (binding) {
                ctx.conversation.input.for(binding.ctx).setDraft(`${quote}\n\n`)
              }
            } catch (err) {
              console.error('[dsh-plugin-quote-reply] failed to open reply window:', err)
            }
          },
        }),
      },
      SelectionToolbar,
    ),
  )
}
