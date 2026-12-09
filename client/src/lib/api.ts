// Set VITE_API_URL in production (e.g. https://api.example.com); defaults to the local server.
export const API_URL = `${import.meta.env.VITE_API_URL ?? 'http://localhost:3000'}/api`
