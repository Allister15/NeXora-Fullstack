/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the Nexora backend API, e.g. https://backend.up.railway.app/api/v1 */
  readonly VITE_API_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
