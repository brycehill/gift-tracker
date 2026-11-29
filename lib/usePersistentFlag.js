'use client'

import { useCallback, useSyncExternalStore } from 'react'

// A boolean UI preference remembered in this browser (localStorage).
// Falls back to in-memory storage when localStorage is unavailable, and
// renders as `false` on the server to avoid hydration mismatches.
const memory = {}
const listeners = new Set()

const subscribe = (callback) => {
  listeners.add(callback)
  window.addEventListener('storage', callback)
  return () => {
    listeners.delete(callback)
    window.removeEventListener('storage', callback)
  }
}

const read = (key) => {
  try {
    const stored = localStorage.getItem(key)
    if (stored !== null) return stored === '1'
  } catch {}
  return memory[key] ?? false
}

export default function usePersistentFlag(key) {
  const value = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => false,
  )

  const setValue = useCallback(
    (next) => {
      memory[key] = next
      try {
        localStorage.setItem(key, next ? '1' : '0')
      } catch {}
      listeners.forEach((listener) => listener())
    },
    [key],
  )

  return [value, setValue]
}
