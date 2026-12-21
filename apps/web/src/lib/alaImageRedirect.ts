/**
 * The shared image proxy Worker (Fieldwork-Labs/homepage,
 * workers/ala-image-proxy). It takes the same `?url=` parameter this
 * endpoint used to, and only fetches images from ALA's image server.
 */
export const ALA_IMAGE_PROXY_URL = "https://ala-images.fieldworklabs.xyz/"

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, If-None-Match, If-Modified-Since",
}

/**
 * Sends a request for the old proxy on to the shared Worker, with its query
 * string unchanged. 308 keeps the method, and the day-long cache lets a
 * browser skip this hop without fixing it in place for good.
 */
export const redirectToAlaImageProxy = (requestUrl: string) => {
  const target = new URL(ALA_IMAGE_PROXY_URL)
  target.search = new URL(requestUrl).search
  return new Response(null, {
    status: 308,
    headers: {
      ...corsHeaders,
      Location: target.toString(),
      "Cache-Control": "public, max-age=86400",
    },
  })
}
