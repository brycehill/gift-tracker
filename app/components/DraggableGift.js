'use client'

import { useState } from 'react'
import Gift from './Gift'

export default function DraggableGift({ gift, onMoveToGiftList }) {
  const [isDragging, setIsDragging] = useState(false)

  const handleDragStart = (e) => {
    setIsDragging(true)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('giftId', gift.id.toString())
  }

  const handleDragEnd = () => {
    setIsDragging(false)
  }

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={`cursor-move transition-opacity ${isDragging ? 'opacity-50' : 'opacity-100'}`}
    >
      <Gift
        {...gift}
        simplified
        showMoveButton
        onMoveToGiftList={onMoveToGiftList}
      />
    </div>
  )
}
