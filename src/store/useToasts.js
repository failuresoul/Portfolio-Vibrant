import { create } from 'zustand'

const LIFETIME = 6000
let nextId = 1

export const useToasts = create((set) => ({
  toasts: [],
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}))

export function notify({ title, text }) {
  const id = nextId++
  useToasts.setState((state) => ({ toasts: [...state.toasts, { id, title, text }] }))
  setTimeout(() => useToasts.getState().dismiss(id), LIFETIME)
}
