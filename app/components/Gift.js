'use client'

import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createPortal } from 'react-dom'
import { categoryBadge } from '../../lib/categories'
import { formatMoney } from '../../lib/money'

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
              className="flex-1 min-w-0 break-words text-slate-800 font-medium cursor-pointer hover:text-primary-600 transition-colors"
              onClick={() => handleClick('name')}
            >
              {name}
            </div>
          )}

          <div className="flex items-center gap-1.5">
            {/* Add to this year's list (tap alternative to dragging) */}
            {showMoveButton && onMoveToGiftList && (
              <button
                type="button"
                onClick={() => onMoveToGiftList(id)}
                className="px-2.5 py-1.5 pointer-coarse:py-2 rounded-lg text-xs font-semibold bg-primary-600 text-white hover:bg-primary-700 transition-colors whitespace-nowrap"
              >
                + Add to list
              </button>
            )}

            {/* Delete Button - no confirmation for gift ideas */}
            <button
              onClick={handleDeleteClick}
              className="p-1.5 pointer-coarse:p-2.5 rounded-lg transition-all bg-slate-200 text-slate-500 hover:bg-red-100 hover:text-red-600 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 focus-visible:opacity-100"
              title="Delete idea"
              aria-label="Delete idea"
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

  // Actions are hover-revealed for mouse users, always visible on touch
  const revealClass =
    'pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 focus-visible:opacity-100'

  // Full gift view
  return (
    <div
      className={`rounded-lg border-2 p-3 sm:p-4 transition-all group ${
        completed
          ? 'border-primary-300 bg-primary-50'
          : 'border-slate-200 bg-slate-50'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox (padded for a ~44px touch target) */}
        <button
          onClick={handleToggleComplete}
          aria-label={completed ? 'Mark as not purchased' : 'Mark as purchased'}
          aria-pressed={completed}
          className="flex-shrink-0 p-2.5 -m-2.5"
        >
          <span
            className={`block w-6 h-6 rounded border-2 transition-all ${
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
          </span>
        </button>

        {/* Gift Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            {/* Name */}
            {isEditing.name ? (
              <input
                value={editingState.name}
                className="flex-1 min-w-0 px-3 py-1.5 border-2 border-primary-300 rounded-lg focus:outline-none focus:border-primary-500"
                name="name"
                ref={nameRef}
                onChange={handleChange}
                onBlur={handleSave}
                onKeyDown={(e) => e.key === 'Enter' && handleSave(e)}
              />
            ) : (
              <h4
                className={`text-base sm:text-lg font-semibold leading-snug break-words cursor-pointer hover:text-primary-600 transition-colors ${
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

            {/* Price */}
            {isEditing.price ? (
              <div className="relative flex-shrink-0">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-600 font-bold">
                  $
                </span>
                <input
                  value={editingState.price}
                  className="w-24 pl-6 pr-2 py-1.5 border-2 border-primary-400 rounded-lg focus:outline-none focus:border-primary-500 text-right font-bold [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  name="price"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0"
                  ref={priceRef}
                  onChange={handleChange}
                  onBlur={handleSave}
                  onKeyDown={(e) => e.key === 'Enter' && handleSave(e)}
                />
              </div>
            ) : (
              <button
                type="button"
                className="flex-shrink-0 px-2.5 py-1 bg-white border border-slate-300 rounded-lg hover:border-primary-500 hover:shadow-sm transition-all text-base sm:text-lg font-bold text-slate-800 tabular-nums"
                onClick={() => handleClick('price')}
              >
                {formatMoney(price)}
              </button>
            )}
          </div>

          {/* Notes (only shown when present or being edited) */}
          {isEditing.notes ? (
            <textarea
              value={editingState.notes}
              className="mt-2 w-full px-3 py-2 border-2 border-primary-300 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
              name="notes"
              ref={notesRef}
              onChange={handleChange}
              onBlur={handleSave}
              rows="2"
              placeholder="Add notes..."
            />
          ) : (
            <>
              {notes && (
                <p
                  className="mt-1 text-sm text-slate-600 break-words cursor-pointer hover:text-primary-600 transition-colors"
                  onClick={() => handleClick('notes')}
                >
                  {notes}
                </p>
              )}
              {/* Phones: "Add note" sits where the note will appear */}
              {!notes && (
                <button
                  type="button"
                  onClick={() => handleClick('notes')}
                  className="sm:hidden text-xs font-medium text-slate-500 hover:text-primary-600 py-2.5 -my-1.5 pr-4"
                >
                  + Add note
                </button>
              )}
            </>
          )}

          {/* Controls row */}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {categoryOptions && onChangeCategory && (
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <span className="sr-only sm:not-sr-only">Move to</span>
                <select
                  value={category || ''}
                  onChange={(e) => onChangeCategory(id, e.target.value || null)}
                  aria-label="Move to section"
                  className="px-2 py-1 pointer-coarse:py-2 border border-slate-300 rounded-md bg-white text-slate-700 text-xs focus:outline-none focus:border-primary-500 cursor-pointer"
                >
                  {categoryOptions.map((opt) => (
                    <option key={opt.key || 'other'} value={opt.key || ''}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {!notes && !isEditing.notes && (
              <button
                type="button"
                onClick={() => handleClick('notes')}
                className={`hidden sm:inline-flex text-xs font-medium text-slate-500 hover:text-primary-600 px-1 py-1 pointer-coarse:py-2 transition-all ${revealClass}`}
              >
                + Add note
              </button>
            )}

            <div className="ml-auto flex items-center gap-1.5">
              {/* Move to Gift Ideas Button (for gift list items) */}
              {showMoveToGiftIdeas && onMoveToGiftIdeas && (
                <button
                  onClick={() => onMoveToGiftIdeas(id)}
                  className={`p-1.5 pointer-coarse:p-2.5 rounded-lg bg-slate-200 text-slate-600 hover:bg-slate-300 transition-all ${revealClass}`}
                  title="Move to gift ideas"
                  aria-label="Move to gift ideas"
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
                className={`p-1.5 pointer-coarse:p-2.5 rounded-lg transition-all bg-slate-200 text-slate-500 hover:bg-red-100 hover:text-red-600 ${revealClass}`}
                title="Delete gift"
                aria-label="Delete gift"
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
