'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

// Compact "Move ▾" button that opens a menu of the other sections.
// The menu is portaled to <body> with fixed positioning so it never gets
// clipped by a card, and opens upward when there's no room below.
export default function MoveMenu({
  current,
  options,
  onSelect,
  className = '',
}) {
  const [pos, setPos] = useState(null) // null = closed
  const buttonRef = useRef(null)
  const menuRef = useRef(null)

  const choices = options.filter((o) => (o.key ?? null) !== (current ?? null))

  const open = () => {
    const r = buttonRef.current.getBoundingClientRect()
    const menuHeight = choices.length * 44 + 36
    const spaceBelow = window.innerHeight - r.bottom
    const openUp = spaceBelow < menuHeight && r.top > spaceBelow
    setPos({
      right: Math.max(8, window.innerWidth - r.right),
      ...(openUp
        ? { bottom: window.innerHeight - r.top + 6 }
        : { top: r.bottom + 6 }),
    })
  }

  useEffect(() => {
    if (!pos) return
    const close = () => setPos(null)
    const onPointerDown = (e) => {
      if (
        !menuRef.current?.contains(e.target) &&
        !buttonRef.current?.contains(e.target)
      )
        close()
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        close()
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [pos])

  if (choices.length === 0) return null

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => (pos ? setPos(null) : open())}
        aria-haspopup="menu"
        aria-expanded={!!pos}
        title="Move to another section"
        className={`inline-flex items-center gap-1 pl-2.5 pr-2 py-1.5 pointer-coarse:py-2.5 rounded-lg bg-slate-200 text-slate-600 hover:bg-slate-300 text-xs font-semibold transition-all ${
          pos ? 'bg-slate-300' : className
        }`}
      >
        Move
        <svg
          className={`w-4 h-4 transition-transform ${pos ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {pos &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={pos}
            className="fixed z-50 min-w-[12rem] py-1.5 bg-white rounded-xl border border-slate-200 shadow-xl"
          >
            <p className="px-3 pt-1 pb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Move to
            </p>
            {choices.map((opt) => (
              <button
                key={opt.key || 'other'}
                type="button"
                role="menuitem"
                onClick={() => {
                  setPos(null)
                  onSelect(opt.key ?? null)
                }}
                className={`w-full text-left px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-100 focus:bg-slate-100 focus:outline-none ${
                  opt.separated && choices.length > 1
                    ? 'border-t border-slate-200 mt-1'
                    : ''
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  )
}
