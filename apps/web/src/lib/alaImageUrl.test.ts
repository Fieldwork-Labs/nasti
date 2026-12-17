import { describe, expect, it } from "vitest"
import { parseAllowedImageUrl } from "./alaImageUrl"

describe("parseAllowedImageUrl", () => {
  it.each([
    "https://images.ala.org.au/image/abc-123/thumbnail",
    "https://images.ala.org.au/store/a/b/c/thumbnail",
  ])("allows %s", (url) => {
    expect(parseAllowedImageUrl(url)).not.toBeNull()
  })

  it.each([
    "http://images.ala.org.au/image/abc",
    "https://images.ala.org.au.evil.example/image/abc",
    "https://user:pass@images.ala.org.au/image/abc",
    "https://images.ala.org.au:8443/image/abc",
    "https://images.ala.org.au/ws/admin",
    "https://169.254.169.254/latest/meta-data",
    "https://example.com/cat.jpg",
    "not a url",
    "",
  ])("refuses %s", (url) => {
    expect(parseAllowedImageUrl(url)).toBeNull()
  })
})
