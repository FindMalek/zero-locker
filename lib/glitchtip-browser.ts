import { init, type Breadcrumb, type ErrorEvent } from "@sentry/browser"

function withoutQuery(url: string) {
  return url.split(/[?#]/)[0]
}

// Queries and hashes can carry tokens or typed text, so only paths leave the browser.
function scrubEvent(event: ErrorEvent) {
  const request = event.request
  if (request?.url) request.url = withoutQuery(request.url)
  if (request?.headers?.Referer) {
    request.headers.Referer = withoutQuery(request.headers.Referer)
  }
  if (request) delete request.query_string
  return event
}

function scrubBreadcrumb(breadcrumb: Breadcrumb) {
  if (breadcrumb.category === "console") return null
  const data = breadcrumb.data
  for (const key of ["from", "to", "url"]) {
    const value = data?.[key]
    if (data && typeof value === "string") data[key] = withoutQuery(value)
  }
  return breadcrumb
}

// A named import keeps the lazy chunk to the core SDK.
export function startGlitchtip(dsn: string) {
  init({
    dsn,
    environment:
      window.location.hostname === "localhost" ? "development" : "production",
    tracesSampleRate: 0,
    // Extensions and ad blockers, not the site.
    ignoreErrors: [/ResizeObserver loop/, /extension:\/\//],
    beforeSend: scrubEvent,
    beforeBreadcrumb: scrubBreadcrumb,
  })
}
