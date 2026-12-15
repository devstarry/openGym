// My Gym: English (UK) only, so the admin screens' strings are their English source.
/** Whether the language has its own admin pack. My Gym has none: English everywhere. */
export const adminHasPack = () => false

export function adminT(source, ...args) {
  let value = source
  for (let i = 0; i < args.length; i++) value = value.replaceAll('{' + i + '}', () => String(args[i]))
  return value
}

// One sentence from its parts (My Gym: English only, so an English comma and full stop).
export function adminSentence(parts) {
  return parts.filter(Boolean).join(', ') + '.'
}
