// Browser errors to GlitchTip. The SDK loads when the page is idle, so it
// never competes with the first paint.
const dsn = process.env.NEXT_PUBLIC_GLITCHTIP_DSN

if (dsn && typeof window !== "undefined") {
  const start = () => {
    import("@/lib/glitchtip-browser").then(({ startGlitchtip }) =>
      startGlitchtip(dsn)
    )
  }

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(start, { timeout: 4000 })
  } else {
    setTimeout(start, 2000)
  }
}
