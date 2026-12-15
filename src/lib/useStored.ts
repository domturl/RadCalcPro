import { useEffect, useState } from 'react'

/**
 * useState that persists to localStorage so field entries survive an app
 * restart or the phone locking. Key is namespaced per calculator.
 */
export function useStored<T>(key: string, initial: T): [T, (v: T) => void] {
  const fullKey = `radcalc:${key}`
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(fullKey)
      return raw === null ? initial : (JSON.parse(raw) as T)
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(fullKey, JSON.stringify(value))
    } catch {
      /* storage full or unavailable — ignore */
    }
  }, [fullKey, value])
  return [value, setValue]
}

/** Run a calculation, turning thrown errors into a message. */
export function attempt<T>(fn: () => T): { value: T | null; error: string | null } {
  try {
    const value = fn()
    if (typeof value === 'number' && !Number.isFinite(value)) return { value: null, error: 'Result is not a finite number — check inputs' }
    return { value, error: null }
  } catch (e) {
    return { value: null, error: e instanceof Error ? e.message : String(e) }
  }
}
