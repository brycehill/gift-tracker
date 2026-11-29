'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'

// Recipients sidebar on desktop; a collapsible bar above the content on
// smaller screens. Tapping a recipient closes the bar.
export default function RecipientsPanel({ names, header, children }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  const match = pathname.match(/\/recipient\/([^/]+)/)
  const current = match
    ? names.find((n) => n.toLowerCase() === decodeURIComponent(match[1]))
    : null

  return (
    <aside className="lg:w-72 lg:flex-shrink-0">
      <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 lg:p-6 lg:sticky lg:top-8">
        {/* Mobile toggle bar */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="lg:hidden w-full flex items-center justify-between gap-3 px-4 py-3 min-h-[48px] text-left"
        >
          <span className="font-bold text-slate-800 flex items-center gap-2">
            <span>👥</span> Recipients
          </span>
          <span className="flex items-center gap-2 min-w-0 text-sm text-slate-600">
            <span className="truncate">{current || 'Choose…'}</span>
            <svg
              className={`w-5 h-5 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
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
          </span>
        </button>

        <div
          className={`${open ? 'block' : 'hidden'} lg:block px-4 pb-4 lg:p-0 border-t border-slate-200 lg:border-0 pt-4 lg:pt-0`}
          onClick={(e) => {
            if (e.target.closest('a')) setOpen(false)
          }}
        >
          {header}
          {children}
        </div>
      </div>
    </aside>
  )
}
