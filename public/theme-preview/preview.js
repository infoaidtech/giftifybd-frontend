// Isolated examples: no storefront storage, cart, network or payment actions.
document.querySelectorAll('[data-indeterminate]').forEach(input => { input.indeterminate = true })
document.querySelectorAll('[data-demo]').forEach(button => {
  button.addEventListener('click', () => {
    button.closest('.theme').querySelector('[role=status]').textContent = 'Preview only — no store data was changed.'
  })
})
document.querySelectorAll('[data-open-dialog]').forEach(button => {
  button.addEventListener('click', () => {
    const dialog = document.getElementById(button.dataset.openDialog)
    dialog.showModal()
  })
})
document.querySelectorAll('[data-close-dialog]').forEach(button => {
  button.addEventListener('click', () => button.closest('dialog').close())
})
document.querySelectorAll('.swatch').forEach(swatch => {
  const color = getComputedStyle(swatch.closest('.theme')).getPropertyValue(swatch.dataset.token).trim()
  swatch.querySelector('.chip').style.setProperty('--swatch', color)
  swatch.querySelector('code').textContent = color.toUpperCase()
})
