// My Gym: English (UK) only, so the admin screens' strings are their English source.
export function adminT(source, ...args) {
  let value = source
  for (let i = 0; i < args.length; i++) value = value.replaceAll('{' + i + '}', () => String(args[i]))
  return value
}
