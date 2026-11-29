'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { RECIPIENT_GROUPS, DEFAULT_GROUP } from '../../lib/groups'

export default function AddRecipientButton() {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    group: DEFAULT_GROUP,
  })
  const inputRef = useRef(null)

  const handleOpen = () => {
    setIsOpen(true)
    setTimeout(() => {
      inputRef.current?.focus()
    }, 100)
  }

  const handleCancel = () => {
    setIsOpen(false)
    setFormData({ name: '', group: DEFAULT_GROUP })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const res = await fetch('/api/recipient', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        setFormData({ name: '', group: DEFAULT_GROUP })
        setIsOpen(false)
        router.refresh()
      } else {
        const error = await res.json()
        alert(error.error || 'Failed to add recipient')
      }
    } catch (error) {
      alert('Error adding recipient')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) {
    return (
      <button
        onClick={handleOpen}
        className="w-full px-4 py-2 border-2 border-dashed border-slate-300 text-primary-700 rounded-lg hover:bg-primary-50 hover:border-primary-400 transition-all font-semibold text-sm flex items-center justify-center gap-2 group"
      >
        <svg
          className="w-4 h-4 group-hover:scale-110 transition-transform"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4v16m8-8H4"
          />
        </svg>
        Add Recipient
      </button>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-primary-50 border-2 border-primary-300 rounded-lg p-3"
    >
      <input
        ref={inputRef}
        type="text"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm mb-2"
        placeholder="Recipient name"
        required
        disabled={isSubmitting}
      />
      <select
        value={formData.group}
        onChange={(e) => setFormData({ ...formData, group: e.target.value })}
        className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm mb-2"
        disabled={isSubmitting}
      >
        {RECIPIENT_GROUPS.map((g) => (
          <option key={g} value={g}>
            {g}
          </option>
        ))}
      </select>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleCancel}
          className="flex-1 px-3 py-1.5 text-sm text-slate-600 hover:text-slate-800 transition-colors"
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex-1 px-3 py-1.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-semibold disabled:opacity-50 shadow-md"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Adding...' : 'Add'}
        </button>
      </div>
    </form>
  )
}
