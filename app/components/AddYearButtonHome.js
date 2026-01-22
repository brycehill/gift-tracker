'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'

export default function AddYearButtonHome() {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [yearName, setYearName] = useState('')
  const inputRef = useRef(null)

  const handleOpen = () => {
    setIsOpen(true)
    setTimeout(() => {
      inputRef.current?.focus()
    }, 100)
  }

  const handleCancel = () => {
    setIsOpen(false)
    setYearName('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const res = await fetch('/api/year', {
        method: 'POST',
        body: JSON.stringify({ name: yearName }),
      })

      if (res.ok) {
        setYearName('')
        setIsOpen(false)
        router.refresh()
      } else {
        const error = await res.json()
        alert(error.error || 'Failed to add year')
      }
    } catch (error) {
      alert('Error adding year')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) {
    return (
      <div
        onClick={handleOpen}
        className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-dashed border-green-300 hover:border-green-400 p-6 cursor-pointer transition-all hover:shadow-lg group h-full flex items-center"
      >
        <div className="flex flex-col items-center justify-center text-center w-full">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4 group-hover:bg-green-200 transition-colors">
            <svg
              className="w-8 h-8 text-green-700 group-hover:scale-110 transition-transform"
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
          </div>
          <h3 className="text-xl font-semibold text-slate-800">Add New Year</h3>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-green-400 p-6 h-full flex items-center">
      <form onSubmit={handleSubmit} className="space-y-4 w-full">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Year Name
          </label>
          <input
            ref={inputRef}
            type="text"
            value={yearName}
            onChange={(e) => setYearName(e.target.value)}
            className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-green-500 text-lg"
            placeholder="e.g., 2024"
            required
            disabled={isSubmitting}
          />
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleCancel}
            className="flex-1 px-4 py-2 border-2 border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 px-4 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800 transition-colors font-medium disabled:opacity-50"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating...' : 'Create Year'}
          </button>
        </div>
      </form>
    </div>
  )
}
