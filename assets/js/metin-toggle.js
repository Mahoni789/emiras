(() => {
  'use strict'

  const modeKey = 'origViewMode'
  const valid = mode => ['orig-only', 'trans-only', 'both'].includes(mode)

  const getStoredMode = () => {
    try {
      const value = localStorage.getItem(modeKey)
      if (value !== null && !valid(value)) localStorage.removeItem(modeKey)
      return valid(value) ? value : 'both'
    } catch (_) {
      return 'both'
    }
  }

  // storage engelliyse bile bellekte tut
  let preference = getStoredMode()

  const setStoredMode = mode => {
    let saved = true
    try {
      localStorage.setItem(modeKey, mode)
    } catch (_) {
      saved = false
    }
    document.documentElement.toggleAttribute('data-orig-mode-unsaved', !saved)
  }

  const setMode = mode => {
    const root = document.documentElement
    root.classList.toggle('view-both', mode === 'both')
    root.classList.toggle('view-trans-only', mode === 'trans-only')
  root.classList.toggle('view-orig-only', mode === 'orig-only')
    try {
      window.dispatchEvent(new CustomEvent('orig-mode-change', {
        detail: { mode }
      }))
    } catch (_) {}
  }

  const syncControls = () => {
    // (İleride istersen) radyo/buton seçici
    document.querySelectorAll('[data-orig-mode-value]').forEach(button => {
      const selected = button.getAttribute('data-orig-mode-value') === preference
      if (button.type === 'radio') {
        button.checked = selected
        return
      }
      button.setAttribute('aria-pressed', selected ? 'true' : 'false')
      button.classList.toggle('td-is-active', selected)
    })
  }

  const apply = mode => {
    if (!valid(mode)) return
    preference = mode
    setStoredMode(mode)
    setMode(mode)
    syncControls()
  }

  // Başlangıç: HTML'e sınıfı ekle (init script zaten ekledi ama garantiye al)
  try {
    setMode(preference)
  } finally {
    document.documentElement.removeAttribute('data-orig-mode-init')
  }

  // Sekmeler arası senkron
  window.addEventListener('storage', event => {
    if (event.key !== modeKey && event.key !== null) return
    preference = getStoredMode()
    setMode(preference)
    syncControls()
  })

  // window.addEventListener('DOMContentLoaded', () => {
 //  syncControls()

//    document.querySelectorAll('[data-orig-mode-toggle]').forEach(toggle => {
   //   toggle.addEventListener('click', () => {
      //  apply(document.documentElement.classList.contains('view-both')
   //       ? 'trans-only'
  //        : 'both')
 //     })
  //  })

  document.querySelectorAll('[data-orig-mode-toggle]').forEach(toggle => {
    toggle.addEventListener('click', () => {
      const current = mode.find(mod =>
        document.documentElement.classList.contains(
          mod === 'both' ? 'view-both' :
          mod === 'trans-only' ? 'view-trans-only' :
          'view-orig-only'
        )
      ) || 'trans-only';

      const nextIndex = (mode.indexOf(current) + 1) % mode.length;

      apply(mode[nextIndex]);
    });
  });

    document.querySelectorAll('[data-orig-mode-value]').forEach(button => {
      button.addEventListener(button.type === 'radio' ? 'change' : 'click', () => {
        apply(button.getAttribute('data-orig-mode-value'))
      })
    })
})()