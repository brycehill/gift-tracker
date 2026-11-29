'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import usePersistentFlag from '../../../../../lib/usePersistentFlag'
import Gift from '../../../../components/Gift'
import AddGiftButton from '../../../../components/AddGiftButton'
import DraggableGift from '../../../../components/DraggableGift'
import {
  CATEGORY_OPTIONS,
  LIST_CATEGORIES,
  SLOT_CATEGORIES,
  isSlotCategory,
} from '../../../../../lib/categories'
import { formatMoney } from '../../../../../lib/money'

// A collapsible card for one Kids section. Collapsed state is remembered
// per section (across kids and years) in this browser.
function SectionCard({
  sectionKey,
  emoji,
  title,
  meta,
  dropProps,
  isDragOver,
  children,
}) {
  const [collapsed, setCollapsed] = usePersistentFlag(
    `gift-tracker:collapsed:${sectionKey}`,
  )
  const toggle = () => setCollapsed(!collapsed)

  return (
    <section
      {...dropProps}
      className={`rounded-xl border-2 overflow-hidden transition-all ${
        isDragOver
          ? 'border-primary-400 ring-2 ring-primary-200'
          : 'border-slate-200 bg-white'
      }`}
    >
      <button
        type="button"
        onClick={toggle}
        aria-expanded={!collapsed}
        className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-800 transition-colors text-left ${
          collapsed ? '' : 'border-b border-slate-200'
        }`}
      >
        <h4 className="text-sm font-bold uppercase tracking-wide flex items-center gap-2">
          <svg
            className={`w-4 h-4 text-slate-500 transition-transform ${collapsed ? '-rotate-90' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
          <span className="text-base">{emoji}</span> {title}
        </h4>
        {meta && (
          <span className="text-xs font-semibold text-slate-500">{meta}</span>
        )}
      </button>
      {!collapsed && (
        <div className={`p-3 sm:p-4 ${isDragOver ? 'bg-primary-50' : ''}`}>
          {children}
        </div>
      )}
    </section>
  )
}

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
  const isKid = recipient.group === 'Kids'

  const [dragOverCategory, setDragOverCategory] = useState(null)

  // Organize gifts by category for Kids. Each slot category holds one gift;
  // list categories hold any number; extras and uncategorized gifts go to
  // "Other" so nothing is hidden.
  const sumPrices = (list) =>
    list.reduce((sum, g) => sum + Number(g.price || 0), 0)
  const countLabel = (list, noun) =>
    list.length > 0
      ? `${list.length} ${list.length === 1 ? noun : `${noun}s`} · ${formatMoney(sumPrices(list))}`
      : null

  const categorizedGifts = isKid
    ? gifts.reduce(
        (acc, gift) => {
          if (Array.isArray(acc[gift.category])) {
            acc[gift.category].push(gift)
          } else if (isSlotCategory(gift.category) && !acc[gift.category]) {
            acc[gift.category] = gift
          } else {
            acc.other.push(gift)
          }
          return acc
        },
        {
          ...Object.fromEntries(SLOT_CATEGORIES.map((c) => [c.key, null])),
          ...Object.fromEntries(LIST_CATEGORIES.map((c) => [c.key, []])),
          other: [],
        },
      )
    : null
  const filledSlots = isKid
    ? SLOT_CATEGORIES.filter((c) => categorizedGifts[c.key]).length
    : 0

  const renderGiftRow = (gift) => (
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
        {...(isKid && {
          categoryOptions: CATEGORY_OPTIONS,
          onChangeCategory: handleMoveToGiftList,
        })}
      />
    </div>
  )

  // category: undefined leaves the gift's category unchanged; null clears it.
  // Moving into an occupied slot bumps the current occupant to "Other".
  const handleMoveToGiftList = async (giftId, category) => {
    try {
      const occupant = isSlotCategory(category)
        ? categorizedGifts?.[category]
        : null
      if (occupant && occupant.id !== giftId) {
        await fetch(`/api/gift/${occupant.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ category: null }),
        })
      }

      const res = await fetch(`/api/gift/${giftId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isGiftIdea: false,
          collectionId: collection.id, // Assign to current year
          ...(category !== undefined && { category }),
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
          category: null, // Ideas are uncategorized; avoids slot collisions later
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

  // Drop zones inside the Kids gift list: a category slot, or "Other" (null)
  const categoryDropProps = (categoryKey) => ({
    onDragOver: (e) => {
      e.preventDefault()
      e.stopPropagation()
      e.dataTransfer.dropEffect = 'move'
      setIsDragOver(false)
      setDragOverCategory(categoryKey)
    },
    onDragLeave: (e) => {
      e.stopPropagation()
      if (!e.currentTarget.contains(e.relatedTarget)) {
        setDragOverCategory(null)
      }
    },
    onDrop: async (e) => {
      e.preventDefault()
      e.stopPropagation()
      setDragOverCategory(null)
      setIsDragOver(false)
      const giftId = e.dataTransfer.getData('giftId')
      if (giftId) {
        await handleMoveToGiftList(
          Number(giftId),
          categoryKey === 'other' ? null : categoryKey,
        )
      }
    },
  })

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
    <div className="flex flex-col gap-4 sm:gap-6">
      {/* Gift Ideas and Notes - Side by Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Gift Ideas Section */}
        <div
          className={`backdrop-blur rounded-xl shadow-md border-2 p-4 sm:p-6 transition-all ${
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
              <span className="hidden lg:inline text-xs text-slate-500 font-normal">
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
        <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <span>📝</span> Notes
          </h3>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onBlur={handleSaveNote}
            placeholder="Add notes about gift ideas, preferences, sizes, etc..."
            className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-primary-500 min-h-[100px] lg:min-h-[200px]"
            disabled={isSavingNote}
          />
          {isSavingNote && (
            <p className="text-xs text-slate-500 mt-2">Saving...</p>
          )}
        </div>
      </div>

      {/* Gift List Section (first on phones, below ideas/notes on desktop) */}
      <div
        className={`order-first lg:order-none backdrop-blur rounded-xl shadow-md border-2 p-3 sm:p-6 transition-all ${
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

        {isKid ? (
          <>
            {/* Kids: three distinct section cards */}
            <div className="space-y-5">
              {/* The 4 Gifts: Want / Need / Wear / Read */}
              <SectionCard
                sectionKey="slots"
                emoji="🎁"
                title="The 4 Gifts"
                meta={`${filledSlots} of ${SLOT_CATEGORIES.length} chosen`}
              >
                <div className="divide-y divide-slate-100">
                  {SLOT_CATEGORIES.map((category) => {
                    const categoryGift = categorizedGifts[category.key]
                    const isOver = dragOverCategory === category.key
                    return (
                      <div
                        key={category.key}
                        {...(!categoryGift && categoryDropProps(category.key))}
                        className={`py-3 first:pt-0 last:pb-0 sm:grid sm:grid-cols-[8rem_1fr] sm:gap-4 sm:items-start rounded-lg transition-all ${
                          isOver ? 'bg-primary-50 ring-2 ring-primary-400' : ''
                        }`}
                      >
                        <div className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-2 sm:mb-0 sm:pt-3">
                          <span>{category.emoji}</span>
                          {category.short}
                        </div>
                        {categoryGift ? (
                          renderGiftRow(categoryGift)
                        ) : isOver ? (
                          <div className="border-2 border-dashed border-primary-400 rounded-lg p-3 text-center text-sm text-primary-700">
                            Drop to set as {category.label.toLowerCase()}
                          </div>
                        ) : (
                          <AddGiftButton
                            recipientId={recipient.id}
                            collectionId={collection.id}
                            isGiftIdea={false}
                            category={category.key}
                            label={`Add ${category.short}`}
                          />
                        )}
                      </div>
                    )
                  })}
                </div>
              </SectionCard>

              {/* List sections: Stocking Stuffers, Christmas Eve PJs */}
              {LIST_CATEGORIES.map((category) => (
                <SectionCard
                  key={category.key}
                  sectionKey={category.key}
                  emoji={category.emoji}
                  title={category.label}
                  meta={countLabel(categorizedGifts[category.key], 'item')}
                  dropProps={categoryDropProps(category.key)}
                  isDragOver={dragOverCategory === category.key}
                >
                  <div className="space-y-3">
                    {categorizedGifts[category.key].map(renderGiftRow)}
                    <AddGiftButton
                      recipientId={recipient.id}
                      collectionId={collection.id}
                      isGiftIdea={false}
                      category={category.key}
                      label={category.addLabel}
                    />
                  </div>
                </SectionCard>
              ))}

              {/* Other Gifts */}
              <SectionCard
                sectionKey="other"
                emoji="🎀"
                title="Other Gifts"
                meta={countLabel(categorizedGifts.other, 'gift')}
                dropProps={categoryDropProps('other')}
                isDragOver={dragOverCategory === 'other'}
              >
                <div className="space-y-3">
                  {categorizedGifts.other.map(renderGiftRow)}
                  <AddGiftButton
                    recipientId={recipient.id}
                    collectionId={collection.id}
                    isGiftIdea={false}
                  />
                </div>
              </SectionCard>
            </div>
          </>
        ) : (
          <>
            {/* Regular Gift List for Extended Family */}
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
              <div className="space-y-3 mt-4">{gifts.map(renderGiftRow)}</div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
