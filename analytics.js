// La variable GA4_ID se inyecta al publicar en GitHub Pages.
;(() => {
  const id = document.currentScript.dataset.ga4
  const gtm = document.currentScript.dataset.gtm
  const direct = /^G-[A-Z0-9]+$/.test(id)
  const lifetime = 90 * 86400000
  const key = 'rcu-analytics-v1'
  const panel = document.querySelector('#consent')
  const open = document.querySelector('#privacy-open')
  let choice, started = false
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    const age = Date.now() - saved?.time
    if (age >= 0 && age < lifetime && ['yes','no'].includes(saved.choice)) choice = saved.choice
  } catch {}
  document.querySelector('#privacy').hidden = false
  open.onclick = () => panel.showModal()
  panel.oncancel = event => { if (!choice) event.preventDefault() }
  if (!choice) panel.showModal()

  function tag() { window.dataLayer.push(arguments) }
  function track(event, params) {
    if (!started || choice !== 'yes') return
    if (direct) tag('event', event, params)
    else window.dataLayer.push({event, ...params})
  }
  function enable() {
    if (started || (!direct && !/^GTM-[A-Z0-9]+$/.test(gtm))) return
    started = true
    window.dataLayer = window.dataLayer || []
    tag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    })
    const script = document.createElement('script')
    script.async = true
    // Una sola vía de medición por página.
    if (direct) {
      window['ga-disable-' + id] = false
      tag('js', new Date())
      tag('config', id, {
        allow_google_signals: false, allow_ad_personalization_signals: false,
        cookie_domain: 'none', cookie_prefix: 'rcu', cookie_expires: lifetime / 1000
      })
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id
    } else {
      window.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'})
      script.src = 'https://www.googletagmanager.com/gtm.js?id=' + gtm
    }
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
    if (direct) window['ga-disable-' + id] = true
    if (started) tag('consent', 'update', {analytics_storage:'denied'})
    for (const entry of document.cookie.split(';')) {
      const name = entry.split('=')[0].trim()
      if (/^(?:rcu)?_+ga(?:_|$)/.test(name)) {
        document.cookie = name + '=; Max-Age=0; Path=/'
        document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname
      }
    }
    if (started) location.reload()
  }
  panel.querySelectorAll('[data-choice]').forEach(button => {
    button.onclick = () => {
      choice = button.dataset.choice
      try { localStorage.setItem(key, JSON.stringify({choice, time:Date.now()})) } catch {}
      panel.close()
      if (choice === 'yes') enable()
      else disable()
    }
  })
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) location.reload()
  })
  if (choice === 'yes') enable()
})()
