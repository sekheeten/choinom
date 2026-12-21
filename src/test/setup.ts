// jsdom lacks ResizeObserver, which Radix's Slider uses to measure itself.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
