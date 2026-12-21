import { describe, expect, it } from "vitest"
import {
  ALA_IMAGE_PROXY_URL,
  redirectToAlaImageProxy,
} from "./alaImageRedirect"

const imageUrl = "https://images.ala.org.au/image/abc-123/thumbnail"
const oldProxy = "https://nasti.pages.dev/api/ala_image_proxy"

describe("redirectToAlaImageProxy", () => {
  it("sends the request to the shared proxy with the same url parameter", () => {
    const response = redirectToAlaImageProxy(
      `${oldProxy}?url=${encodeURIComponent(imageUrl)}`,
    )
    expect(response.status).toBe(308)
    const location = new URL(response.headers.get("Location") ?? "")
    expect(location.origin + location.pathname).toBe(ALA_IMAGE_PROXY_URL)
    expect(location.searchParams.get("url")).toBe(imageUrl)
  })

  it("keeps the query string exactly as the client sent it", () => {
    const query = `?url=${encodeURIComponent(imageUrl)}&v=2`
    const response = redirectToAlaImageProxy(`${oldProxy}${query}`)
    expect(new URL(response.headers.get("Location") ?? "").search).toBe(query)
  })

  it("lets any origin follow it and limits how long it is cached", () => {
    const response = redirectToAlaImageProxy(oldProxy)
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*")
    expect(response.headers.get("Cache-Control")).toBe("public, max-age=86400")
  })
})
