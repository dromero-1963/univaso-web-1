const menu = document.querySelector('#menu')
const links = document.querySelector('#links')
function toggleMenu(open) {
  links.classList.toggle('hidden', !open)
  menu.setAttribute('aria-expanded', String(open))
}
menu.onclick = () => toggleMenu(links.classList.contains('hidden'))
links.onclick = event => {
  if (event.target.closest('a')) toggleMenu(false)
}

const theme = document.querySelector('#theme')
const logo = document.querySelector('.hero-title img')
const lightLogo = logo.getAttribute('src')
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  theme.setAttribute('aria-checked', String(dark))
  logo.src = dark ? logo.dataset.dark : lightLogo
}
setTheme(document.documentElement.dataset.theme === 'dark')
theme.onclick = () => {
  setTheme(document.documentElement.dataset.theme !== 'dark')
  try { localStorage.setItem('rcu-theme', document.documentElement.dataset.theme) } catch {}
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') toggleMenu(false)
})

const dialog = document.querySelector('dialog')
document.querySelectorAll('#galeria button').forEach(button => {
  button.onclick = () => {
    const photo = button.querySelector('img')
    const full = dialog.querySelector('img')
    full.src = photo.src
    full.alt = photo.alt
    dialog.showModal()
  }
})
dialog.onclick = () => dialog.close()

const header = document.querySelector('header')
const blocks = [...document.querySelectorAll('main > section, footer')]
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
let frame = 0

function smoothProgress(value) {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

function updateScrollEffects() {
  frame = 0
  const height = innerHeight
  // Keep the floating card above the map, even with animations disabled.
  const clearance = Math.max(0, height - mapPanel.getBoundingClientRect().top + 16)
  quote.style.setProperty('--map-clearance', clearance + 'px')
  quote.classList.toggle('above-map', clearance > 0)
  if (reducedMotion.matches) return
  const maxScroll = document.documentElement.scrollHeight - height
  const scroll = Math.max(0, scrollY)
  // Top-aligned scaling keeps these measurements independent of the animation.
  const tops = blocks.map(block => block.getBoundingClientRect().top + scrollY)
  const scales = tops.map(top => {
    const end = Math.min(maxScroll, top - height * 0.25)
    const start = Math.max(0, Math.min(top - height, end - height * 0.45))
    return end <= start ? 1 : 0.5 + 0.5 * smoothProgress((scroll - start) / (end - start))
  })

  header.style.setProperty('--fade', 1 - smoothProgress(scroll / Math.max(1, tops[0] - height * 0.2)))
  blocks.forEach((block, i) => block.style.setProperty('--zoom', scales[i]))
  if (!quote.inert) {
    const current = Math.min(scroll, maxScroll)
    const contactEntry = tops[contactIndex] - height
    if (current < lastQuoteScroll) {
      lift = Math.min(1, lift + (lastQuoteScroll - current) / (height * 0.85))
    } else if (current > contactEntry && current > lastQuoteScroll) {
      // Only count downward travel while Contacto is on screen.
      const distance = current - Math.max(lastQuoteScroll, contactEntry)
      const range = Math.min(height * 0.85, maxScroll - contactEntry)
      lift = Math.max(0, lift - distance / range)
    }
    lastQuoteScroll = current
    quote.style.setProperty('--lift', smoothProgress(lift))
  }
}

function scheduleScrollEffects() {
  if (!frame) frame = requestAnimationFrame(updateScrollEffects)
}
window.addEventListener('scroll', scheduleScrollEffects, { passive: true })
window.addEventListener('resize', scheduleScrollEffects)
reducedMotion.addEventListener('change', scheduleScrollEffects)
const layoutObserver = new ResizeObserver(scheduleScrollEffects)
for (const element of [header, ...blocks]) layoutObserver.observe(element)
const quote = document.querySelector('#cotizacion')
const mapPanel = document.querySelector('#ubicacion')
const cardObserver = new ResizeObserver(() => {
  mapPanel.style.setProperty('--card-height', quote.getBoundingClientRect().height + 'px')
})
cardObserver.observe(quote, { box: 'border-box' })
const contactIndex = blocks.indexOf(document.querySelector('#contacto'))
let lift = 0
let lastQuoteScroll = 0
updateScrollEffects()
quote.append(document.querySelector('footer .social').cloneNode(true))
const contactHeading = document.querySelector('#contacto h2')
const footer = document.querySelector('footer')
const footerObserver = new ResizeObserver(() => {
  quote.style.setProperty('--footer-height', footer.offsetHeight + 'px')
})
footerObserver.observe(footer, { box: 'border-box' })

// Only the first visit to Contacto opens the card. Later visits require footer entry.
const quoteObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting || !quote.inert) continue
    lastQuoteScroll = scrollY
    lift = 0
    quote.style.setProperty('--lift', 0)
    quote.inert = false
    quoteObserver.unobserve(contactHeading)
  }
})
quoteObserver.observe(contactHeading)
quoteObserver.observe(footer)
quote.querySelector('button').onclick = () => { quote.inert = true }
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !dialog.open) quote.inert = true
})
