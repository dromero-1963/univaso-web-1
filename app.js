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

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue
    entry.target.classList.add('visible')
    observer.unobserve(entry.target)
  }
})
document.documentElement.classList.add('js')
document.querySelectorAll('section').forEach(section => observer.observe(section))
