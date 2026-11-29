'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import usePersistentFlag from '../../lib/usePersistentFlag'

const SHOW_ALL_KEY = 'gift-tracker:sidebar-show-all'

// Checkbox for the sidebar header; shares state with the list below it
export function ShowAllRecipientsToggle() {
  const [showAll, setShowAll] = usePersistentFlag(SHOW_ALL_KEY)
  return (
    <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 cursor-pointer select-none">
      <input
        type="checkbox"
        checked={showAll}
        onChange={(e) => setShowAll(e.target.checked)}
        className="w-4 h-4 rounded border-slate-300 accent-primary-600 cursor-pointer"
      />
      Show all
    </label>
  )
}

// groups: [{ group, members: [{ id, name, giftCount }] }]
export default function RecipientSidebarList({ yearId, groups }) {
  const pathname = usePathname()
  const [showAll, setShowAll] = usePersistentFlag(SHOW_ALL_KEY)

  const hrefFor = (name) =>
    `/year/${yearId}/recipient/${encodeURIComponent(name.toLowerCase())}`

  // The recipient you're viewing always stays visible, even with no gifts
  const isVisible = (r) =>
    showAll || r.giftCount > 0 || pathname === hrefFor(r.name)

  const visibleGroups = groups
    .map(({ group, members }) => ({
      group,
      members: members.filter(isVisible),
    }))
    .filter(({ members }) => members.length > 0)

  return (
    <>
      {visibleGroups.length === 0 ? (
        <p className="text-sm text-slate-500 text-center py-4">
          No gifts yet this year.{' '}
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="text-accent-600 hover:text-accent-700 underline"
          >
            Show all recipients
          </button>
        </p>
      ) : (
        visibleGroups.map(({ group, members }, i) => (
          <div
            key={group}
            className={
              i < visibleGroups.length - 1
                ? 'mb-6 pb-6 border-b-2 border-slate-200'
                : ''
            }
          >
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3 px-2">
              {group}
            </h3>
            <nav className="space-y-2">
              {members.map((recipient) => {
                const noGifts = recipient.giftCount === 0
                const allPurchased =
                  !noGifts && recipient.completedCount === recipient.giftCount
                const isActive = pathname === hrefFor(recipient.name)
                return (
                  <Link
                    key={recipient.id}
                    href={hrefFor(recipient.name)}
                    className={`block px-4 py-3 rounded-lg transition-all border ${
                      isActive
                        ? 'bg-accent-50 border-accent-300'
                        : noGifts
                          ? 'bg-slate-50 hover:bg-slate-100 border-slate-300'
                          : 'bg-white hover:bg-slate-50 border-slate-300'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span
                        className={`font-medium ${noGifts ? 'text-slate-600' : 'text-slate-800'}`}
                      >
                        {recipient.name}
                      </span>
                      <span
                        title={
                          noGifts
                            ? 'No gifts yet'
                            : allPurchased
                              ? recipient.giftCount === 1
                                ? 'Gift purchased'
                                : `All ${recipient.giftCount} gifts purchased`
                              : `${recipient.completedCount} of ${recipient.giftCount} purchased`
                        }
                        className={`text-sm font-semibold min-w-[28px] h-7 px-2 flex items-center justify-center gap-1 rounded-full ${
                          noGifts
                            ? 'bg-slate-200 text-slate-600'
                            : allPurchased
                              ? 'bg-primary-600 text-white'
                              : 'bg-slate-700 text-white'
                        }`}
                      >
                        {allPurchased && (
                          <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                        {recipient.giftCount}
                      </span>
                    </div>
                  </Link>
                )
              })}
            </nav>
          </div>
        ))
      )}
    </>
  )
}
