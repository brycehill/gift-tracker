'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Gift from '../../../../components/Gift'
import AddGiftButton from '../../../../components/AddGiftButton'
import DraggableGift from '../../../../components/DraggableGift'

export default function RecipientClient({
  recipient,
  collection,
  initialGifts,
  initialGiftIdeas,
  initialNote,
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [note, setNote] = useState(initialNote?.content || '')
  const [isSavingNote, setIsSavingNote] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)
  const [isGiftIdeaDragOver, setIsGiftIdeaDragOver] = useState(false)

  const gifts = initialGifts
  const giftIdeas = initialGiftIdeas

  const handleMoveToGiftList = async (giftId) => {
    try {
      const res = await fetch(`/api/gift/${giftId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isGiftIdea: false,
          collectionId: collection.id, // Assign to current year
        }),
      })

      if (res.ok) {
        startTransition(() => {
          router.refresh()
        })
      }
    } catch (error) {
      console.error('Error moving to gift list:', error)
    }
  }

  const handleMoveToGiftIdeas = async (giftId) => {
    try {
      const res = await fetch(`/api/gift/${giftId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isGiftIdea: true,
          collectionId: null, // Remove year association
        }),
      })

      if (res.ok) {
        startTransition(() => {
          router.refresh()
        })
      }
    } catch (error) {
      console.error('Error moving to gift ideas:', error)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
    e.dataTransfer.dropEffect = 'move'
    setIsDragOver(true)
  }

  const handleDragLeave = (e) => {
    e.stopPropagation()
    // Only set to false if we're actually leaving the drop zone, not just entering a child
    if (
      e.currentTarget === e.target ||
      !e.currentTarget.contains(e.relatedTarget)
    ) {
      setIsDragOver(false)
    }
  }

  const handleDrop = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)

    const giftId = e.dataTransfer.getData('giftId')
    if (giftId) {
      await handleMoveToGiftList(Number(giftId))
    }
  }

  const handleGiftIdeaDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
    e.dataTransfer.dropEffect = 'move'
    setIsGiftIdeaDragOver(true)
  }

  const handleGiftIdeaDragLeave = (e) => {
    e.stopPropagation()
    // Only set to false if we're actually leaving the drop zone, not just entering a child
    if (
      e.currentTarget === e.target ||
      !e.currentTarget.contains(e.relatedTarget)
    ) {
      setIsGiftIdeaDragOver(false)
    }
  }

  const handleGiftIdeaDrop = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsGiftIdeaDragOver(false)

    const giftId = e.dataTransfer.getData('giftId')
    if (giftId) {
      await handleMoveToGiftIdeas(Number(giftId))
    }
  }

  const handleSaveNote = async () => {
    setIsSavingNote(true)
    try {
      const res = await fetch('/api/recipient-note', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientId: recipient.id,
          collectionId: collection.id,
          content: note,
        }),
      })

      if (res.ok) {
        // Note saved successfully
      }
    } catch (error) {
      console.error('Error saving note:', error)
    } finally {
      setIsSavingNote(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Gift Ideas and Notes - Side by Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gift Ideas Section */}
        <div
          className={`backdrop-blur rounded-xl shadow-md border-2 p-6 transition-all ${
            isGiftIdeaDragOver
              ? 'border-primary-400 bg-primary-50'
              : 'border-slate-200 bg-white/90'
          }`}
          onDragOver={handleGiftIdeaDragOver}
          onDragLeave={handleGiftIdeaDragLeave}
          onDrop={handleGiftIdeaDrop}
        >
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <span>💡</span> Gift Ideas
            {isGiftIdeaDragOver ? (
              <span className="text-sm text-accent-600 animate-pulse ml-2">
                Drop here to add to gift ideas
              </span>
            ) : (
              <span className="text-xs text-slate-500 font-normal">
                (Drag items to gift list below)
              </span>
            )}
          </h3>

          <AddGiftButton
            recipientId={recipient.id}
            collectionId={collection.id}
            isGiftIdea={true}
          />

          {giftIdeas.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-slate-500 text-sm">
                No gift ideas yet - add some above!
              </p>
            </div>
          ) : (
            <div className="space-y-3 mt-4">
              {giftIdeas.map((gift) => (
                <div key={gift.id} onDragOver={(e) => e.stopPropagation()}>
                  <DraggableGift
                    gift={gift}
                    onMoveToGiftList={handleMoveToGiftList}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notes Section */}
        <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <span>📝</span> Notes
          </h3>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onBlur={handleSaveNote}
            placeholder="Add notes about gift ideas, preferences, sizes, etc..."
            className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-primary-500 min-h-[200px]"
            disabled={isSavingNote}
          />
          {isSavingNote && (
            <p className="text-xs text-slate-500 mt-2">Saving...</p>
          )}
        </div>
      </div>

      {/* Gift List Section */}
      <div
        className={`backdrop-blur rounded-xl shadow-md border-2 p-6 transition-all ${
          isDragOver
            ? 'border-primary-400 bg-primary-50'
            : 'border-slate-200 bg-white/90'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <span>🎁</span> Gift List
          {isDragOver && (
            <span className="text-sm text-accent-600 animate-pulse ml-2">
              Drop here to add to gift list
            </span>
          )}
        </h3>

        <AddGiftButton
          recipientId={recipient.id}
          collectionId={collection.id}
          isGiftIdea={false}
        />

        {gifts.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-slate-500 text-sm">
              No gifts yet - add one above or drag from gift ideas at top!
            </p>
          </div>
        ) : (
          <div className="space-y-3 mt-4">
            {gifts.map((gift) => (
              <div
                key={gift.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = 'move'
                  e.dataTransfer.setData('giftId', gift.id.toString())
                }}
                onDragOver={(e) => e.stopPropagation()}
                className="cursor-move"
              >
                <Gift
                  {...gift}
                  showMoveToGiftIdeas
                  onMoveToGiftIdeas={handleMoveToGiftIdeas}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
