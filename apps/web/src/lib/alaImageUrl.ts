/** The only host the image proxy fetches from. */
export const ALA_IMAGE_HOST = "images.ala.org.au"

const ALLOWED_PATH_PREFIXES = ["/image/", "/store/"]

/**
 * Returns the URL when it is an https image URL on ALA's image server, or
 * null for anything else. Same rules as Fieldbook's ala-image-proxy Worker.
 */
export const parseAllowedImageUrl = (
  raw: string | null | undefined,
): URL | null => {
  if (!raw) return null
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return null
  }
  if (url.protocol !== "https:") return null
  if (url.hostname !== ALA_IMAGE_HOST) return null
  if (url.port !== "") return null
  if (url.username !== "" || url.password !== "") return null
  if (!ALLOWED_PATH_PREFIXES.some((prefix) => url.pathname.startsWith(prefix)))
    return null
  url.hash = ""
  return url
}
