'use client'

import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createPortal } from 'react-dom'
import { categoryBadge } from '../../lib/categories'

export default function Gift(props) {
  const {
    id,
    name,
    price,
    completed,
    notes,
    showMoveButton,
    onMoveToGiftList,
    showMoveToGiftIdeas,
    onMoveToGiftIdeas,
    simplified,
    category,
    showCategory,
    categoryOptions,
    onChangeCategory,
  } = props
  const badge = showCategory ? categoryBadge(category) : null
  const [isEditing, setIsEditing] = useState({
    name: false,
    price: false,
    notes: false,
  })
  const [editingState, setEditingState] = useState({
    name,
    price,
    notes: notes || '',
  })
  const [isPending, startTransition] = useTransition()
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const router = useRouter()

  const nameRef = useRef()
  const priceRef = useRef()
  const notesRef = useRef()

  const handleClick = (field) => {
    setIsEditing((s) => ({ ...s, [field]: true }))
    setTimeout(() => {
      if (field === 'name') nameRef.current?.focus()
      if (field === 'price') priceRef.current?.focus()
      if (field === 'notes') notesRef.current?.focus()
    })
  }

  const handleChange = (evt) => {
    const { name, value } = evt.currentTarget
    setEditingState((s) => ({ ...s, [name]: value }))
  }

  const handleSave = async (evt) => {
    const fieldName = evt.currentTarget.name
    const value = editingState[fieldName]

    setIsEditing((s) => ({ ...s, [fieldName]: false }))

    try {
      const updateData = {}
      if (fieldName === 'name') {
        updateData.name = value
      } else if (fieldName === 'price') {
        updateData.price = parseFloat(value) || 0
      } else if (fieldName === 'notes') {
        updateData.notes = value || null
      }

      const res = await fetch(`/api/gift/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      })

      if (res.ok) {
        startTransition(() => {
          router.refresh()
        })
      }
    } catch (error) {
      console.error('Error saving gift:', error)
    }
  }

  const handleToggleComplete = async () => {
    try {
      const res = await fetch(`/api/gift/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          completed: !completed,
        }),
      })

      if (res.ok) {
        startTransition(() => {
          router.refresh()
        })
      }
    } catch (error) {
      console.error('Error toggling completion:', error)
    }
  }

  const handleDeleteClick = () => {
    // Show modal for regular gifts, delete immediately for gift ideas
    if (simplified) {
      confirmDelete()
    } else {
      setShowDeleteModal(true)
    }
  }

  const confirmDelete = async () => {
    setShowDeleteModal(false)

    try {
      const res = await fetch(`/api/gift/${id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        startTransition(() => {
          router.refresh()
        })
      }
    } catch (error) {
      console.error('Error deleting gift:', error)
    }
  }

  // Simplified gift ideas view
  if (simplified) {
    return (
      <div className="bg-slate-50 rounded-lg border-2 border-slate-200 p-3 transition-all group hover:bg-slate-100">
        <div className="flex items-center justify-between gap-3">
          {/* Name */}
          {isEditing.name ? (
            <input
              value={editingState.name}
              className="flex-1 px-3 py-1 border-2 border-primary-300 rounded-lg focus:outline-none focus:border-primary-500"
              name="name"
              ref={nameRef}
              onChange={handleChange}
              onBlur={handleSave}
              onKeyDown={(e) => e.key === 'Enter' && handleSave(e)}
            />
          ) : (
            <div
              className="flex-1 text-slate-800 font-medium cursor-pointer hover:text-primary-600 transition-colors"
              onClick={() => handleClick('name')}
            >
              {name}
            </div>
          )}

          <div className="flex items-center gap-1">
            {/* Delete Button - no confirmation for gift ideas */}
            <button
              onClick={handleDeleteClick}
              className="p-1.5 rounded-lg transition-all bg-slate-200 text-slate-400 hover:bg-red-100 hover:text-red-600 opacity-0 group-hover:opacity-100"
              title="Delete"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Full gift view
  return (
    <div
      className={`bg-slate-50 rounded-lg border-2 p-4 transition-all group ${
        completed ? 'border-primary-300 bg-primary-50' : 'border-slate-200'
      }`}
    >
      <div className="flex items-start gap-4 relative">
        {/* Checkbox */}
        <button
          onClick={handleToggleComplete}
          className={`flex-shrink-0 w-6 h-6 rounded border-2 mt-1 transition-all ${
            completed
              ? 'bg-primary-600 border-primary-600'
              : 'bg-white border-slate-300 hover:border-primary-500'
          }`}
        >
          {completed && (
            <svg
              className="w-full h-full text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </button>

        {/* Gift Details */}
        <div className="flex-1 min-w-0">
          {/* Name */}
          {isEditing.name ? (
            <div className="mb-2">
              <input
                value={editingState.name}
                className="w-full px-3 py-2 border-2 border-primary-300 rounded-lg focus:outline-none focus:border-primary-500"
                name="name"
                ref={nameRef}
                onChange={handleChange}
                onBlur={handleSave}
                onKeyDown={(e) => e.key === 'Enter' && handleSave(e)}
              />
            </div>
          ) : (
            <h4
              className={`text-lg font-semibold mb-1 cursor-pointer hover:text-primary-600 transition-colors ${
                completed ? 'line-through text-slate-500' : 'text-slate-800'
              }`}
              onClick={() => handleClick('name')}
            >
              {name}
              {badge && (
                <span className="ml-2 align-middle inline-block text-xs font-medium no-underline px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                  {badge}
                </span>
              )}
            </h4>
          )}

          {/* Notes */}
          {isEditing.notes ? (
            <div className="mb-2">
              <textarea
                value={editingState.notes}
                className="w-full px-3 py-2 border-2 border-primary-300 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
                name="notes"
                ref={notesRef}
                onChange={handleChange}
                onBlur={handleSave}
                rows="2"
                placeholder="Add notes..."
              />
            </div>
          ) : (
            <p
              className="text-sm text-slate-600 cursor-pointer hover:text-primary-600 transition-colors mb-2"
              onClick={() => handleClick('notes')}
            >
              {notes || '(click to add notes)'}
            </p>
          )}

          {/* Category picker (Kids only) */}
          {categoryOptions && onChangeCategory && (
            <label className="inline-flex items-center gap-2 text-xs text-slate-500">
              Move to
              <select
                value={category || ''}
                onChange={(e) => onChangeCategory(id, e.target.value || null)}
                className="px-2 py-1 border border-slate-300 rounded-md bg-white text-slate-700 focus:outline-none focus:border-primary-500 cursor-pointer"
              >
                {categoryOptions.map((opt) => (
                  <option key={opt.key || 'other'} value={opt.key || ''}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        {/* Price */}
        <div className="flex-shrink-0 text-right flex items-start gap-2">
          {isEditing.price ? (
            <div className="relative inline-block">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600 font-bold text-lg">
                $
              </span>
              <input
                value={editingState.price}
                className="w-32 pl-7 pr-3 py-2 border-2 border-primary-400 rounded-lg focus:outline-none focus:border-primary-500 text-right text-lg font-bold [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                name="price"
                type="number"
                step="0.01"
                min="0"
                ref={priceRef}
                onChange={handleChange}
                onBlur={handleSave}
                onKeyDown={(e) => e.key === 'Enter' && handleSave(e)}
              />
            </div>
          ) : (
            <div
              className="px-3 py-2 bg-white border border-slate-300 rounded-lg cursor-pointer hover:border-primary-500 hover:shadow-sm transition-all min-w-[128px]"
              onClick={() => handleClick('price')}
            >
              <span className="text-lg font-bold text-slate-800">
                ${Number(price).toFixed(2)}
              </span>
            </div>
          )}

          {/* Move to Gift Ideas Button (for gift list items) */}
          {showMoveToGiftIdeas && onMoveToGiftIdeas && (
            <button
              onClick={() => onMoveToGiftIdeas(id)}
              className="p-2 rounded-lg bg-slate-200 text-slate-600 hover:bg-slate-300 transition-all opacity-0 group-hover:opacity-100"
              title="Move to gift ideas"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                />
              </svg>
            </button>
          )}

          {/* Delete Button */}
          <button
            onClick={handleDeleteClick}
            className="p-2 rounded-lg transition-all bg-slate-200 text-slate-400 hover:bg-red-100 hover:text-red-600 opacity-0 group-hover:opacity-100"
            title="Delete gift"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal - Using Portal */}
      {showDeleteModal &&
        typeof window !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowDeleteModal(false)}
          >
            <div
              className="bg-white rounded-xl shadow-2xl p-6 max-w-md mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold text-slate-800 mb-2">
                Delete Gift?
              </h3>
              <p className="text-slate-600 mb-6">
                Are you sure you want to delete{' '}
                <span className="font-semibold">&ldquo;{name}&rdquo;</span>?
                This action cannot be undone.
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
