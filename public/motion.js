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
if (location.protocol === 'file:') {
  showPreviewLink()
} else if (location.hostname !== 'home.olog2n.workers.dev') {
  const button = form.querySelector('button')
  button.disabled = true
  fetch('/message', {method:'HEAD'}).then(response => {
    if (response.headers.get('Allow') === 'POST') button.disabled = false
    else showPreviewLink()
  }).catch(showPreviewLink)
}
form.addEventListener('submit', async event => {
  event.preventDefault()
  const status = form.querySelector('output')
  const button = form.querySelector('button')
  button.disabled = true
  status.textContent = 'Sending…'
  try {
    const response = await fetch('/message', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify(Object.fromEntries(new FormData(form)))
    })
    if (response.status === 204) {
      form.reset()
      status.textContent = 'Thanks for writing! Your message is in my inbox.'
    } else if (response.status === 429) {
      status.textContent = 'Please wait a minute before sending again.'
    } else if (response.status === 400) {
      status.textContent = 'Check your email address and fill in all required fields.'
    } else throw Error()
  } catch {
    status.textContent = "I couldn't confirm delivery. Please try again or find me on LinkedIn below."
  } finally {
    button.disabled = false
  }
})

