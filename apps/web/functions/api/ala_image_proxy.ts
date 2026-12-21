import {
  corsHeaders,
  redirectToAlaImageProxy,
} from "../../src/lib/alaImageRedirect"

// This endpoint used to fetch any URL it was given, so anyone could use it as
// an open proxy. It now fetches nothing: requests go on to the shared image
// proxy Worker, so builds that still call this address keep their images.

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
  return redirectToAlaImageProxy(context.request.url)
}

export async function onRequestHead(context: { request: Request }) {
  return redirectToAlaImageProxy(context.request.url)
}
