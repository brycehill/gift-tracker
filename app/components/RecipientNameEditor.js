'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

// Recipient name heading with an inline rename. After a rename the page
// moves to the new URL, since recipient pages are addressed by name.
export default function RecipientNameEditor({ id, name, yearName }) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(name)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const start = () => {
    setValue(name)
    setError('')
    setEditing(true)
  }

  const cancel = () => {
    setEditing(false)
    setError('')
  }

  const save = async () => {
    const next = value.trim()
    if (!next || next === name) return cancel()
    setSaving(true)
    setError('')
    try {
      const res = await fetch(`/api/recipient/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: next }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Could not rename')
        return
      }
      setEditing(false)
      router.replace(
        `/year/${yearName}/recipient/${encodeURIComponent(data.name.toLowerCase())}`,
      )
      router.refresh()
    } catch {
      setError('Could not rename')
    } finally {
      setSaving(false)
    }
  }

  if (!editing) {
    return (
      <div className="flex items-center gap-1 min-w-0">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 truncate">
          {name}
        </h2>
        <button
          type="button"
          onClick={start}
          title={`Rename ${name}`}
          aria-label={`Rename ${name}`}
          className="flex-shrink-0 p-2 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-slate-100 transition-colors"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15.232 5.232l3.536 3.536M9 13l6.232-6.232a2.5 2.5 0 113.536 3.536L12.536 16.536a2 2 0 01-.878.513L8 18l.951-3.658A2 2 0 019.464 13.464z"
            />
          </svg>
        </button>
      </div>
    )
  }

  return (
    <div className="flex-1 min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') save()
            if (e.key === 'Escape') cancel()
          }}
          autoFocus
          aria-label="Recipient name"
          className="flex-1 min-w-0 basis-48 px-3 py-1.5 text-xl sm:text-2xl font-bold text-slate-800 border-2 border-primary-300 rounded-lg focus:outline-none focus:border-primary-500"
        />
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="px-3 py-2 bg-primary-600 text-white rounded-lg text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
        <button
          type="button"
          onClick={cancel}
          className="px-3 py-2 text-sm text-slate-600 hover:text-slate-800 transition-colors"
        >
          Cancel
        </button>
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  )
}
