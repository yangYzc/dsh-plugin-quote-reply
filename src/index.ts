/**
 * dsh-plugin-quote-reply — host half.
 *
 * Pure client-surface plugin: the host half exists only so the plugin appears
 * in the profile's Cordis loader (see cordis.patch.yml). All behavior lives in
 * the browser half shipped via exports["./client"] and discovered through the
 * package.json `dsh.client` declaration.
 */
export const name = 'dsh-plugin-quote-reply'

/** Host plugin body — no host-side behavior for this surface plugin. */
export function apply(): void {}
