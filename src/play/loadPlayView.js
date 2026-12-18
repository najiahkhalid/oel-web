// Owner: Zeeshan. Loads Play mode's code ahead of the circular reveal.
let loaded = null

export async function preloadPlayView() {
  loaded = await import('./PlayView.jsx')
}

// Once preloaded, React gets the page immediately instead of showing an empty fallback.
export function loadPlayView() {
  return loaded ? { then: (resolve) => resolve(loaded) } : import('./PlayView.jsx')
}
