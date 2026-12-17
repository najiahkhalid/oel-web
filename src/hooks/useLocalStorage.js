import { useEffect, useState } from 'react'

function parse(text, clean) {
  try {
    return clean(JSON.parse(text))
  } catch {
    return clean(null)
  }
}

function read(key, clean) {
  try {
    return parse(localStorage.getItem(key), clean)
  } catch {
    return clean(null) // storage is blocked by the browser
  }
}

// Like useState, but saved in the browser.
// clean(value) must return a valid value for any input, including null.
// Define it outside the component so it stays the same between renders.
export function useLocalStorage(key, clean) {
  const [value, setValue] = useState(() => read(key, clean))

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage is full or blocked: the app still works until the page is closed.
    }
  }, [key, value])

  // Follow changes made in another tab, so the two tabs do not overwrite each other.
  useEffect(() => {
    function onStorage(event) {
      if (event.key === key) setValue(parse(event.newValue, clean))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [key, clean])

  return [value, setValue]
}
