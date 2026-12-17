import { parseAllowedImageUrl } from "../../src/lib/alaImageUrl"

const MAX_REDIRECTS = 3

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, If-None-Match, If-Modified-Since",
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      ...corsHeaders,
      "Access-Control-Max-Age": "86400",
    },
  })
}

export async function onRequestGet(context: { request: Request }) {
  const url = new URL(context.request.url)
  // Only ALA's image server. Without this the proxy fetched any URL, so
  // anyone could use it as an open proxy.
  const allowed = parseAllowedImageUrl(url.searchParams.get("url"))

  if (!allowed) {
    return new Response("Only images.ala.org.au image URLs are allowed", {
      status: 400,
      headers: { ...corsHeaders, "Cache-Control": "no-store" },
    })
  }
  const imageUrl = allowed.toString()

  try {
    // Create a cache key based on the image URL
    const cacheKey = new Request(
      `https://cache-internal/v1/ala_image_proxy/${imageUrl}`,
      { method: "GET" },
    )

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    const cache = caches.default
    let response = await cache.match(cacheKey)

    // If not in cache, fetch from ALA
    if (!response) {
      // Get client's cache headers
      const ifNoneMatch = context.request.headers.get("If-None-Match")
      const ifModifiedSince = context.request.headers.get("If-Modified-Since")

      // Follow redirects by hand so each hop passes the same allow-list.
      let target: URL | null = allowed
      let alaResponse: Response | null = null
      for (let hop = 0; target && hop <= MAX_REDIRECTS; hop++) {
        const hopResponse: Response = await fetch(target.toString(), {
          redirect: "manual",
          headers: {
            ...(ifNoneMatch && { "If-None-Match": ifNoneMatch }),
            ...(ifModifiedSince && { "If-Modified-Since": ifModifiedSince }),
          },
        })
        const isRedirect =
          hopResponse.status >= 300 &&
          hopResponse.status < 400 &&
          hopResponse.status !== 304
        if (!isRedirect) {
          alaResponse = hopResponse
          break
        }
        const location = hopResponse.headers.get("Location")
        target = location
          ? parseAllowedImageUrl(new URL(location, target).toString())
          : null
      }
      if (!alaResponse) {
        return new Response("Upstream redirect not allowed", {
          status: 502,
          headers: { ...corsHeaders, "Cache-Control": "no-store" },
        })
      }

      // If the origin returns 304 Not Modified, relay that to the client
      if (alaResponse.status === 304) {
        return new Response(null, {
          status: 304,
          headers: {
            ...corsHeaders,
            "Cache-Control": "public, max-age=31536000, immutable",
            ...(alaResponse.headers.get("ETag") && {
              ETag: alaResponse.headers.get("ETag")!,
            }),
            ...(alaResponse.headers.get("Last-Modified") && {
              "Last-Modified": alaResponse.headers.get("Last-Modified")!,
            }),
          },
        })
      }

      const contentType = alaResponse.headers.get("Content-Type") ?? ""
      if (!alaResponse.ok || !contentType.startsWith("image/")) {
        return new Response(`ALA returned ${alaResponse.status}`, {
          status: alaResponse.status === 404 ? 404 : 502,
          headers: { ...corsHeaders, "Cache-Control": "no-store" },
        })
      }

      const imageBlob = await alaResponse.blob()

      // Get original cache headers
      const etag = alaResponse.headers.get("ETag")
      const lastModified = alaResponse.headers.get("Last-Modified")

      // Create response with caching headers
      response = new Response(imageBlob, {
        headers: {
          ...corsHeaders,
          "Content-Type": contentType,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "public, max-age=31536000, immutable",
          // Only add ETag and Last-Modified if they exist
          ...(etag && { ETag: etag }),
          ...(lastModified && { "Last-Modified": lastModified }),
          // Add Vary header to handle different origins
          Vary: "Origin",
        },
      })

      // Store in Cloudflare cache
      await cache.put(cacheKey, response.clone())
    }

    return response
  } catch (error) {
    return new Response(`Error fetching image: ${(error as Error).message}`, {
      status: 500,
      headers: {
        ...corsHeaders,
        // Don't cache errors
        "Cache-Control": "no-store",
      },
    })
  }
}
