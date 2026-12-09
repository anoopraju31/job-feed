// jsdom has no window.matchMedia. Default: no query matches (a mobile-width
// screen, like the server render). Tests that need another answer replace it
// with vi.stubGlobal("matchMedia", ...).

export function installMatchMediaDefault() {
  if (typeof window.matchMedia === "function") return;
  window.matchMedia = (query: string): MediaQueryList => ({
    media: query,
    matches: false,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  });
}
