// La variable GA4_ID se inyecta al publicar en GitHub Pages.
;(() => {
  const id = document.currentScript.dataset.ga4
  if (!/^G-[A-Z0-9]+$/.test(id)) return
  const key = 'rcu-analytics-v1'
  const panel = document.querySelector('#consent')
  const open = document.querySelector('#privacy-open')
  let choice, started = false
  try { choice = localStorage.getItem(key) } catch {}
  document.querySelector('#privacy').hidden = false
  panel.hidden = ['yes', 'no'].includes(choice)
  open.onclick = () => {
    panel.hidden = false
    panel.querySelector('button').focus()
  }

  function tag() { window.dataLayer.push(arguments) }
  function track(event, params) {
    if (started && choice === 'yes') tag('event', event, params)
  }
  function enable() {
    window['ga-disable-' + id] = false
    if (started) return
    started = true
    window.dataLayer = window.dataLayer || []
    tag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    })
    tag('js', new Date())
    tag('config', id, {
      allow_google_signals: false, allow_ad_personalization_signals: false,
      cookie_domain: 'none', cookie_prefix: 'rcu', cookie_expires: 60 * 60 * 24 * 90
    })
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id
    document.head.append(script)

    document.addEventListener('click', e => {
      if (e.target.closest('#galeria button')) return track('gallery_open')
      const link = e.target.closest('a')
      if (!link) return
      const placement = link.closest('header') ? 'header' : link.closest('footer') ? 'footer'
        : link.closest('#cotizacion') ? 'quote' : 'contact'
      if (link.matches('.instagram')) track('instagram_click', { placement })
      else if (link.closest('#ubicacion')) track('directions_click', { placement })
      else {
        const channel = link.matches('.whatsapp') ? 'whatsapp' : link.protocol === 'tel:' ? 'phone'
          : link.protocol === 'mailto:' && !link.closest('#privacy') ? 'email' : null
        if (channel) track('contact_click', { channel, placement })
      }
    }, true)
    const quote = document.querySelector('#cotizacion')
    const shown = () => { if (!quote.inert) track('quote_view') }
    new MutationObserver(shown).observe(quote, { attributes: true, attributeFilter: ['inert'] })
    shown()
  }
  function disable() {
    window['ga-disable-' + id] = true
    for (const entry of document.cookie.split(';')) {
      const name = entry.split('=')[0].trim()
      if (/^rcu_+ga(?:_|$)/.test(name)) document.cookie = name + '=; Max-Age=0; Path=/'
    }
    if (started) location.reload()
  }
  panel.querySelectorAll('[data-choice]').forEach(button => {
    button.onclick = () => {
      choice = button.dataset.choice
      try { localStorage.setItem(key, choice) } catch {}
      panel.hidden = true
      if (choice === 'yes') enable()
      else disable()
    }
  })
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) location.reload()
  })
  if (choice === 'yes') enable()
})()
