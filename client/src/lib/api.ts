// Set VITE_API_URL in production (e.g. https://api.example.com); defaults to the local server.
const apiOrigin = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

export const API_URL = `${apiOrigin}/api`
export const TRPC_URL = `${apiOrigin}/trpc`
