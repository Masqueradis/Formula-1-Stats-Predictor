import { resolveSocketBaseUrl } from './socketUrl'

// VITE_API_URL обычно заканчивается на /api; серверные EJS-представления
// смонтированы на том же сервере по адресу /views.
const BACKEND_ROOT = resolveSocketBaseUrl(import.meta.env.VITE_API_URL || '/api')

export function viewsUrl(path = '') {
  return `${BACKEND_ROOT}/views${path}`
}
