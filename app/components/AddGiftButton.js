'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'

export default function AddGiftButton({
  recipientId,
  collectionId,
  isGiftIdea = false,
  category = null,
  label = null,
}) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    notes: '',
    completed: false,
  })
  const nameInputRef = useRef(null)

  const handleOpen = () => {
    setIsOpen(true)
    setTimeout(() => {
      nameInputRef.current?.focus()
    }, 100)
  }

  const handleCancel = () => {
    setIsOpen(false)
    setFormData({ name: '', price: '', notes: '', completed: false })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const res = await fetch('/api/gift', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          recipientId: recipientId,
          collectionId: isGiftIdea ? null : collectionId,
          price: formData.price ? parseFloat(formData.price) : 0,
          completed: formData.completed,
          notes: formData.notes || null,
          isGiftIdea: isGiftIdea,
          category: category,
        }),
      })

      if (res.ok) {
        setFormData({ name: '', price: '', notes: '', completed: false })
        setIsOpen(false)
        router.refresh()
      } else {
        alert('Failed to add gift')
      }
    } catch (error) {
      alert('Error adding gift')
    } finally {
      setIsSubmitting(false)
    }
  }

  const borderColor = 'border-slate-200'
  const hoverColor = 'hover:bg-primary-50 hover:border-primary-400'
  const buttonColor = 'text-primary-700'

  if (!isOpen) {
    return (
      <button
        onClick={handleOpen}
        className={`w-full px-4 py-3 border-2 border-dashed ${borderColor} ${buttonColor} rounded-lg ${hoverColor} transition-all font-semibold flex items-center justify-center gap-2 group`}
      >
        <svg
          className="w-5 h-5 group-hover:scale-110 transition-transform"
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
        {label || (isGiftIdea ? 'Add Gift Idea' : 'Add Gift')}
      </button>
    )
  }

  // Simplified form for gift ideas (name only)
  if (isGiftIdea) {
    return (
      <form
        onSubmit={handleSubmit}
        className="bg-slate-50 border-2 border-slate-300 rounded-lg p-4 mb-3"
      >
        <div className="flex gap-3">
          <input
            ref={nameInputRef}
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="flex-1 px-3 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-primary-500"
            placeholder="Gift idea name"
            required
            disabled={isSubmitting}
          />
          <button
            type="button"
            onClick={handleCancel}
            className="px-3 py-2 text-sm text-slate-600 hover:text-slate-800 transition-colors"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-semibold disabled:opacity-50 shadow-md"
            disabled={isSubmitting}
          >
            Add
          </button>
        </div>
      </form>
    )
  }

  // Full form for gift list
  return (
    <form
      onSubmit={handleSubmit}
      className="bg-primary-50 border-2 border-primary-300 rounded-lg p-4 mb-3"
    >
      <div className="space-y-3">
        {/* Name and Price Row */}
        <div className="flex gap-3">
          <div className="flex-1">
            <input
              ref={nameInputRef}
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-primary-500"
              placeholder="Gift name"
              required
              disabled={isSubmitting}
            />
          </div>
          <div className="w-32">
            <div className="relative">
              <span className="absolute left-3 top-2 text-slate-500">$</span>
              <input
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
                className="w-full pl-7 pr-3 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                placeholder="0.00"
                disabled={isSubmitting}
              />
            </div>
          </div>
        </div>

        {/* Notes */}
        <input
          type="text"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm"
          placeholder="Notes (optional)"
          disabled={isSubmitting}
        />

        {/* Checkbox and Buttons */}
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.completed}
              onChange={(e) =>
                setFormData({ ...formData, completed: e.target.checked })
              }
              className="w-4 h-4 text-primary-600 rounded border-2 border-slate-300"
              disabled={isSubmitting}
            />
            <span className="text-sm text-slate-700">Already purchased</span>
          </label>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-1.5 text-sm text-slate-600 hover:text-slate-800 transition-colors"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-semibold disabled:opacity-50 shadow-md"
              disabled={isSubmitting}
            >
              Add
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}
