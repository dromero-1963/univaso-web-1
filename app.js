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
  if (reducedMotion.matches) return
  const height = innerHeight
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
}

function scheduleScrollEffects() {
  if (!frame && !reducedMotion.matches) frame = requestAnimationFrame(updateScrollEffects)
}
window.addEventListener('scroll', scheduleScrollEffects, { passive: true })
window.addEventListener('resize', scheduleScrollEffects)
reducedMotion.addEventListener('change', scheduleScrollEffects)
const layoutObserver = new ResizeObserver(scheduleScrollEffects)
for (const element of [header, ...blocks]) layoutObserver.observe(element)
updateScrollEffects()
