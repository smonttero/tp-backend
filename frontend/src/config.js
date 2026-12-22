export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')
export const NOMBRE_COMERCIO = import.meta.env.VITE_NOMBRE_COMERCIO || 'Panadería'
export const WHATSAPP = (import.meta.env.VITE_WHATSAPP || '').replace(/\D/g, '')
