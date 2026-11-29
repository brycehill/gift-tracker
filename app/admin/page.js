'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { RECIPIENT_GROUPS, DEFAULT_GROUP } from '../../lib/groups'

export default function ImportPage() {
  const [collections, setCollections] = useState([])
  const [recipients, setRecipients] = useState([])

  // Form states
  const [yearName, setYearName] = useState('')
  const [recipientData, setRecipientData] = useState({
    name: '',
    group: DEFAULT_GROUP,
  })
  const [giftData, setGiftData] = useState({
    name: '',
    recipientId: '',
    collectionId: '',
    price: '',
    completed: false,
    notes: '',
  })

  const [message, setMessage] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [updatingGroup, setUpdatingGroup] = useState(null)
  const [editingRecipient, setEditingRecipient] = useState(null)
  const [editingName, setEditingName] = useState('')

  // Load collections and recipients
  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const collectionsRes = await fetch('/api/year')
      const recipientsRes = await fetch('/api/recipient')

      if (collectionsRes.ok) {
        const data = await collectionsRes.json()
        setCollections(data)
      }
      if (recipientsRes.ok) {
        const data = await recipientsRes.json()
        setRecipients(data)
      }
    } catch (error) {
      console.error('Error loading data:', error)
    }
  }

  const handleAddYear = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/year', {
        method: 'POST',
        body: JSON.stringify({ name: yearName }),
      })
      if (res.ok) {
        setMessage('✅ Year added successfully!')
        setYearName('')
        loadData()
        setTimeout(() => setMessage(''), 3000)
      } else {
        const error = await res.json()
        setMessage(`❌ ${error.error || 'Error adding year'}`)
        setTimeout(() => setMessage(''), 5000)
      }
    } catch (error) {
      setMessage('❌ Error adding year')
      setTimeout(() => setMessage(''), 5000)
    }
  }

  const handleAddRecipient = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/recipient', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(recipientData),
      })
      if (res.ok) {
        setMessage('✅ Recipient added successfully!')
        setRecipientData({ name: '', group: DEFAULT_GROUP })
        loadData()
        setTimeout(() => setMessage(''), 3000)
      } else {
        const error = await res.json()
        setMessage(`❌ ${error.error || 'Error adding recipient'}`)
        setTimeout(() => setMessage(''), 5000)
      }
    } catch (error) {
      setMessage('❌ Error adding recipient')
      setTimeout(() => setMessage(''), 5000)
    }
  }

  const handleAddGift = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/gift', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: giftData.name,
          recipientId: parseInt(giftData.recipientId),
          collectionId: parseInt(giftData.collectionId),
          price: giftData.price ? parseFloat(giftData.price) : 0,
          completed: giftData.completed,
          notes: giftData.notes || null,
        }),
      })
      if (res.ok) {
        setMessage('✅ Gift added successfully!')
        setGiftData({
          name: '',
          recipientId: '',
          collectionId: '',
          price: '',
          completed: false,
          notes: '',
        })
        setTimeout(() => setMessage(''), 3000)
      } else {
        const error = await res.json()
        setMessage(`❌ Error: ${error.error || 'Failed to add gift'}`)
      }
    } catch (error) {
      setMessage('❌ Error adding gift')
    }
  }

  const handleDeleteYear = async (id, name) => {
    if (deleteConfirm !== `year-${id}`) {
      setDeleteConfirm(`year-${id}`)
      return
    }

    try {
      const res = await fetch(`/api/year/${id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        setMessage(`✅ Year "${name}" deleted successfully`)
        setDeleteConfirm(null)
        loadData()
        setTimeout(() => setMessage(''), 3000)
      } else {
        const error = await res.json()
        setMessage(`❌ ${error.error || 'Error deleting year'}`)
        setTimeout(() => setMessage(''), 5000)
      }
    } catch (error) {
      setMessage('❌ Error deleting year')
      setTimeout(() => setMessage(''), 5000)
    }
  }

  const handleDeleteRecipient = async (id, name) => {
    if (deleteConfirm !== `recipient-${id}`) {
      setDeleteConfirm(`recipient-${id}`)
      return
    }

    try {
      const res = await fetch(`/api/recipient/${id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        setMessage(`✅ Recipient "${name}" deleted successfully`)
        setDeleteConfirm(null)
        loadData()
        setTimeout(() => setMessage(''), 3000)
      } else {
        const error = await res.json()
        setMessage(`❌ ${error.error || 'Error deleting recipient'}`)
        setTimeout(() => setMessage(''), 5000)
      }
    } catch (error) {
      setMessage('❌ Error deleting recipient')
      setTimeout(() => setMessage(''), 5000)
    }
  }

  const handleUpdateGroup = async (id, newGroup, name) => {
    setUpdatingGroup(id)
    try {
      const res = await fetch(`/api/recipient/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ group: newGroup }),
      })
      if (res.ok) {
        setMessage(`✅ Updated ${name}'s group to ${newGroup}`)
        loadData()
        setTimeout(() => setMessage(''), 3000)
      } else {
        const error = await res.json()
        setMessage(`❌ ${error.error || 'Error updating group'}`)
        setTimeout(() => setMessage(''), 5000)
      }
    } catch (error) {
      setMessage('❌ Error updating group')
      setTimeout(() => setMessage(''), 5000)
    } finally {
      setUpdatingGroup(null)
    }
  }

  const handleEditRecipient = (id, currentName) => {
    setEditingRecipient(id)
    setEditingName(currentName)
  }

  const handleCancelEdit = () => {
    setEditingRecipient(null)
    setEditingName('')
  }

  const handleSaveRecipientName = async (id) => {
    if (!editingName.trim()) {
      setMessage('❌ Name cannot be empty')
      setTimeout(() => setMessage(''), 3000)
      return
    }

    try {
      const res = await fetch(`/api/recipient/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editingName }),
      })
      if (res.ok) {
        setMessage(`✅ Recipient name updated successfully`)
        setEditingRecipient(null)
        setEditingName('')
        loadData()
        setTimeout(() => setMessage(''), 3000)
      } else {
        const error = await res.json()
        setMessage(`❌ ${error.error || 'Error updating name'}`)
        setTimeout(() => setMessage(''), 5000)
      }
    } catch (error) {
      setMessage('❌ Error updating name')
      setTimeout(() => setMessage(''), 5000)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
      <Link
        href="/"
        className="inline-flex items-center text-slate-600 hover:text-accent-600 transition-colors mb-4"
      >
        <svg
          className="w-5 h-5 mr-2"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
        Back to Home
      </Link>
      <h1 className="text-4xl font-bold mb-8 text-slate-800">Admin</h1>

      {message && (
        <div className="mb-4 p-4 bg-primary-100 border-2 border-primary-300 rounded-lg font-medium">
          {message}
        </div>
      )}

      {/* Add Year/Collection */}
      <div className="mb-6 sm:mb-8 p-4 sm:p-6 bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200">
        <h2 className="text-2xl font-bold mb-4 text-slate-800">
          Add Year/Collection
        </h2>
        <form
          onSubmit={handleAddYear}
          className="flex flex-col sm:flex-row gap-2"
        >
          <input
            type="text"
            placeholder="e.g., 2023"
            value={yearName}
            onChange={(e) => setYearName(e.target.value)}
            className="flex-1 px-4 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-primary-500"
            required
          />
          <button
            type="submit"
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-semibold shadow-md transition-colors"
          >
            Add Year
          </button>
        </form>
        {collections.length > 0 && (
          <div className="mt-4">
            <strong className="text-sm text-slate-700 font-semibold">
              Existing years:
            </strong>
            <div className="mt-2 space-y-2">
              {collections.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border-2 border-slate-200"
                >
                  <span>
                    {c.name}
                    {c._count && (
                      <span className="ml-2 text-xs text-slate-500">
                        ({c._count.gifts}{' '}
                        {c._count.gifts === 1 ? 'gift' : 'gifts'})
                      </span>
                    )}
                  </span>
                  <button
                    onClick={() => handleDeleteYear(c.id, c.name)}
                    className={`px-3 py-1 text-sm rounded ${
                      deleteConfirm === `year-${c.id}`
                        ? 'bg-red-600 text-white'
                        : 'bg-red-100 text-red-700 hover:bg-red-200'
                    }`}
                  >
                    {deleteConfirm === `year-${c.id}`
                      ? 'Confirm Delete'
                      : 'Delete'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Add Recipient */}
      <div className="mb-6 sm:mb-8 p-4 sm:p-6 bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200">
        <h2 className="text-2xl font-bold mb-4 text-slate-800">
          Add Recipient
        </h2>
        <form onSubmit={handleAddRecipient} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              placeholder="Recipient name"
              value={recipientData.name}
              onChange={(e) =>
                setRecipientData({ ...recipientData, name: e.target.value })
              }
              className="flex-1 px-4 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-primary-500"
              required
            />
            <select
              value={recipientData.group}
              onChange={(e) =>
                setRecipientData({ ...recipientData, group: e.target.value })
              }
              className="px-4 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-primary-500"
            >
              {RECIPIENT_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-semibold shadow-md transition-colors"
            >
              Add Recipient
            </button>
          </div>
        </form>
        {recipients.length > 0 && (
          <div className="mt-4">
            <strong className="text-sm text-slate-700 font-semibold">
              Existing recipients:
            </strong>
            <div className="mt-2 space-y-2">
              {recipients.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 rounded-lg border-2 border-slate-200"
                >
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2 flex-1 min-w-0">
                    {editingRecipient === r.id ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className="min-w-0 w-40 px-3 py-1 border-2 border-primary-300 rounded-lg focus:outline-none focus:border-primary-500"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveRecipientName(r.id)
                            if (e.key === 'Escape') handleCancelEdit()
                          }}
                          autoFocus
                        />
                        <button
                          onClick={() => handleSaveRecipientName(r.id)}
                          className="px-2 py-1 bg-primary-600 text-white rounded-lg text-xs hover:bg-primary-700 font-semibold shadow-sm transition-colors"
                        >
                          Save
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="px-2 py-1 bg-slate-300 text-slate-700 rounded-lg text-xs hover:bg-slate-400 font-medium transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleEditRecipient(r.id, r.name)}
                        title={`Rename ${r.name}`}
                        className="group/name inline-flex items-center gap-2 font-semibold hover:text-primary-600 transition-colors"
                      >
                        {r.name}
                        <svg
                          className="w-4 h-4 text-slate-400 group-hover/name:text-primary-600 transition-colors"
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
                        <span className="sr-only">Rename</span>
                      </button>
                    )}
                    <select
                      value={r.group || DEFAULT_GROUP}
                      onChange={(e) =>
                        handleUpdateGroup(r.id, e.target.value, r.name)
                      }
                      disabled={
                        updatingGroup === r.id || editingRecipient === r.id
                      }
                      className="text-xs px-2 py-1 rounded-lg border-2 border-slate-300 bg-white text-slate-700 focus:outline-none focus:border-primary-500 font-medium"
                    >
                      {RECIPIENT_GROUPS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                    {r._count && (
                      <span className="text-xs text-slate-500">
                        ({r._count.gifts}{' '}
                        {r._count.gifts === 1 ? 'gift' : 'gifts'})
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => handleDeleteRecipient(r.id, r.name)}
                    disabled={editingRecipient === r.id}
                    className={`px-3 py-1 text-sm rounded ${
                      deleteConfirm === `recipient-${r.id}`
                        ? 'bg-red-600 text-white'
                        : 'bg-red-100 text-red-700 hover:bg-red-200'
                    } disabled:opacity-50`}
                  >
                    {deleteConfirm === `recipient-${r.id}`
                      ? 'Confirm Delete'
                      : 'Delete'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Add Gift */}
      <div className="mb-6 sm:mb-8 p-4 sm:p-6 bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200">
        <h2 className="text-2xl font-bold mb-4 text-slate-800">Add Gift</h2>
        <form onSubmit={handleAddGift} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1 text-slate-700">
              Gift Name *
            </label>
            <input
              type="text"
              placeholder="Gift name"
              value={giftData.name}
              onChange={(e) =>
                setGiftData({ ...giftData, name: e.target.value })
              }
              className="w-full px-4 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-primary-500"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1 text-slate-700">
                Year *
              </label>
              <select
                value={giftData.collectionId}
                onChange={(e) =>
                  setGiftData({ ...giftData, collectionId: e.target.value })
                }
                className="w-full px-4 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-primary-500"
                required
              >
                <option value="">Select year</option>
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1 text-slate-700">
                Recipient *
              </label>
              <select
                value={giftData.recipientId}
                onChange={(e) =>
                  setGiftData({ ...giftData, recipientId: e.target.value })
                }
                className="w-full px-4 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-primary-500"
                required
              >
                <option value="">Select recipient</option>
                {recipients.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1 text-slate-700">
              Price
            </label>
            <input
              type="number"
              step="0.01"
              placeholder="0.00"
              value={giftData.price}
              onChange={(e) =>
                setGiftData({ ...giftData, price: e.target.value })
              }
              className="w-full px-4 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-primary-500"
            />
          </div>

          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={giftData.completed}
                onChange={(e) =>
                  setGiftData({ ...giftData, completed: e.target.checked })
                }
                className="mr-2"
              />
              <span className="text-sm font-semibold text-slate-700">
                Completed/Purchased
              </span>
            </label>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1 text-slate-700">
              Notes
            </label>
            <textarea
              placeholder="Optional notes"
              value={giftData.notes}
              onChange={(e) =>
                setGiftData({ ...giftData, notes: e.target.value })
              }
              className="w-full px-4 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-primary-500"
              rows="3"
            />
          </div>

          <button
            type="submit"
            className="w-full px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-semibold shadow-md transition-colors"
          >
            Add Gift
          </button>
        </form>
      </div>
    </div>
  )
}
