import type { ImageFormat } from "@fieldworklabs/ala-ts"
import {
  getALAImageQuery as getPackageImageQuery,
  type AlaQueryOptions,
  useALAImage as usePackageImage,
  useALAImages as usePackageImages,
  useALASpeciesImage as usePackageSpeciesImage,
} from "@fieldworklabs/ala-ts/react"

export type { ImageFormat }

// ALA image URLs go through the shared image proxy Worker when it is
// configured, else through the web app's own proxy address.
const webAppUrl = import.meta.env.VITE_WEB_APP_URL
const imageProxyUrl =
  import.meta.env.VITE_ALA_IMAGE_PROXY_URL ||
  (webAppUrl ? `https://${webAppUrl}/api/ala_image_proxy` : undefined)

export const getALAImageQuery = (
  id: string | null | undefined,
  format: ImageFormat,
  options: AlaQueryOptions = {},
) => getPackageImageQuery(id, format, { ...options, imageProxyUrl })

export const useALAImage = (id?: string | null, format?: ImageFormat) =>
  usePackageImage(id, format, { imageProxyUrl })

export const useALAImages = (
  guid?: string | null,
  format?: ImageFormat,
  options: AlaQueryOptions = {},
) => usePackageImages(guid, format, { ...options, imageProxyUrl })

export const useALASpeciesImage = ({
  guid,
  format,
}: {
  guid?: string | null
  format?: ImageFormat
}) => usePackageSpeciesImage({ guid, format, imageProxyUrl })
