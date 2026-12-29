if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add('enter')
      reveals.unobserve(entry.target)
    }
  })
  document.querySelectorAll('#projects .row, .grid a, #contact').forEach(item => reveals.observe(item))
}

const form = document.querySelector('form')
function showPreviewLink() {
  const link = document.createElement('a')
  link.className = 'button'
  link.href = 'https://home.olog2n.workers.dev/#contact'
  link.textContent = 'Open live contact form ↗'
  const info = document.createElement('p')
  info.textContent = 'This preview can’t send messages. Use the live form to write to me.'
  form.replaceChildren(info, link)
  form.className = 'preview'
}
let widget
function loadChallenge(local = false) {
  const status = form.querySelector('output')
  const script = document.createElement('script')
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
  script.onerror = () => {
    status.textContent = 'Verification failed to load. Refresh the page or use Email below.'
  }
  script.onload = () => {
    widget = window.turnstile.render('#challenge', {
      sitekey: local ? '1x00000000000000000000AA' : '0x4AAAAAAHIA5twthR_viwoO',
      action: 'contact',
      size: 'flexible',
      callback: () => {
        if (status.dataset.waiting) {
          status.textContent = ''
          delete status.dataset.waiting
        }
      }
    })
  }
  document.head.append(script)
}
if (location.protocol === 'file:') {
  showPreviewLink()
} else if (location.hostname !== 'home.olog2n.workers.dev') {
  const button = form.querySelector('button')
  button.disabled = true
  fetch('/message', {method:'HEAD'}).then(response => {
    if (response.headers.get('Allow') === 'POST') { button.disabled = false; loadChallenge(true) }
    else showPreviewLink()
  }).catch(showPreviewLink)
} else {
  loadChallenge()
}
form.addEventListener('submit', async event => {
  event.preventDefault()
  const status = form.querySelector('output')
  const button = form.querySelector('button')
  button.disabled = true
  const token = widget != null && window.turnstile.getResponse(widget)
  if (!token) {
    button.disabled = false
    status.dataset.waiting = 'true'
    status.textContent = 'Complete the verification first. If it does not load, refresh or use Email below.'
    return
  }
  status.textContent = 'Sending…'
  try {
    const response = await fetch('/message', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...Object.fromEntries(new FormData(form)), 'cf-turnstile-response': token})
    })
    if (response.status === 204) {
      form.reset()
      status.textContent = 'Thanks for writing! Your message is in my inbox.'
    } else if (response.status === 403) {
      status.textContent = 'Verification expired or failed. Please verify again.'
    } else if (response.status === 429) {
      status.textContent = 'Please wait a minute before sending again.'
    } else if (response.status === 400) {
      status.textContent = 'Check your email address and fill in all required fields.'
    } else throw Error()
  } catch {
    status.textContent = "I couldn't confirm delivery. Please try again or find me on LinkedIn below."
  } finally {
    window.turnstile.reset(widget)
    button.disabled = false
  }
})

