/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SB_PUBLISHABLE_KEY: string
  readonly VITE_WEB_APP_URL: string
  /** Shared ALA image proxy, e.g. https://ala-images.fieldworklabs.xyz/ */
  readonly VITE_ALA_IMAGE_PROXY_URL?: string
  readonly MODE: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
