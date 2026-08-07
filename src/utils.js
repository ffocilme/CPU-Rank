export const getInitials = (name) =>
  name.trim().split(/\s+/).slice(0, 2).map(w => w[0].toUpperCase()).join('')

export const fmtDate = (iso) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })

export const fmtMonth = (iso) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('es-MX', { year: 'numeric', month: 'long' })

// Resolve a CSS var like "var(--s4)" to its actual hex at runtime
export const resolveCssVar = (cssVar) => {
  const name = cssVar.replace(/^var\(/, '').replace(/\)$/, '').trim()
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}
