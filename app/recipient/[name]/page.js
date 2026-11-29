'use client'

import { useState, useEffect, use } from 'react'
import Link from 'next/link'
import Gift from '../../components/Gift'
import SpentOfPlanned from '../../components/SpentOfPlanned'
import { moneyTotals } from '../../../lib/money'

export default function RecipientOverviewPage({ params }) {
  const { name: recipientName } = use(params)
  const [recipient, setRecipient] = useState(null)
  const [yearStats, setYearStats] = useState([])
  const [loading, setLoading] = useState(true)
  const [collapsedYears, setCollapsedYears] = useState({})

  const toggleYear = (yearName) => {
    setCollapsedYears((prev) => ({
      ...prev,
      [yearName]: !prev[yearName],
    }))
  }

  useEffect(() => {
    async function loadRecipient() {
      const decodedRecipientName = decodeURIComponent(recipientName)

      const res = await fetch(
        `/api/recipient/overview/${encodeURIComponent(recipientName)}`,
      )
      if (!res.ok) {
        setLoading(false)
        return
      }

      const data = await res.json()
      // Newest year first (the API groups by year into an object, and JS
      // orders numeric-looking keys ascending, so sort explicitly)
      const years = [...data.yearStats].sort((a, b) =>
        b.name.localeCompare(a.name, undefined, { numeric: true }),
      )
      setRecipient(data.recipient)
      setYearStats(years)

      // Open the most recent year; collapse the rest
      const initialCollapsed = {}
      years.forEach((year, i) => {
        initialCollapsed[year.name] = i !== 0
      })
      setCollapsedYears(initialCollapsed)

      setLoading(false)
    }

    loadRecipient()
  }, [recipientName])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-green-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 p-8 text-center">
            <p className="text-slate-600">Loading...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!recipient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-green-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 p-8 text-center">
            <p className="text-slate-600">Recipient not found</p>
          </div>
        </div>
      </div>
    )
  }

  const totalGifts = yearStats.reduce((sum, year) => sum + year.gifts.length, 0)
  const completedGifts = yearStats.reduce(
    (sum, year) => sum + year.completed,
    0,
  )
  const allTotals = moneyTotals(yearStats.flatMap((year) => year.gifts))

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-green-50">
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center text-slate-600 hover:text-accent-600 transition-colors mb-6 group"
        >
          <svg
            className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform"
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

        {/* Header */}
        <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 p-8 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-slate-800 mb-2">
                {recipient.name}
              </h1>
              <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-slate-100 text-slate-700 border border-slate-300">
                {recipient.group || 'Extended Family'}
              </span>
            </div>
          </div>

          {/* Overall Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
              <p className="text-sm text-slate-600 mb-1">Total Gifts</p>
              <p className="text-3xl font-bold text-slate-800">{totalGifts}</p>
            </div>
            <div className="bg-accent-50 rounded-lg p-4 border border-accent-200">
              <p className="text-sm text-slate-600 mb-1">Completed</p>
              <p className="text-3xl font-bold text-slate-800">
                {completedGifts}
              </p>
            </div>
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
              <p className="text-sm text-slate-600 mb-1">Spent</p>
              <SpentOfPlanned
                spent={allTotals.spent}
                planned={allTotals.planned}
                className="text-3xl font-bold text-slate-800"
              />
            </div>
          </div>
        </div>

        {/* Gifts by Year */}
        {yearStats.length === 0 ? (
          <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-red-200 p-12 text-center">
            <div className="text-6xl mb-4">🎁</div>
            <h3 className="text-xl font-semibold text-slate-800 mb-2">
              No gifts yet
            </h3>
            <p className="text-slate-600">
              Start adding gifts for {recipient.name}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {yearStats.map((yearData) => {
              const isCollapsed = collapsedYears[yearData.name]
              return (
                <div
                  key={yearData.name}
                  className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 overflow-hidden"
                >
                  <button
                    onClick={() => toggleYear(yearData.name)}
                    className="w-full p-6 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <svg
                          className={`w-5 h-5 text-slate-600 transition-transform ${isCollapsed ? 'rotate-0' : 'rotate-90'}`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                        <h2 className="text-2xl font-bold text-slate-800">
                          {yearData.name}
                        </h2>
                        <Link
                          href={`/year/${yearData.name}/recipient/${encodeURIComponent(recipient.name.toLowerCase())}`}
                          className="text-sm text-accent-600 hover:text-accent-700 underline"
                          onClick={(e) => e.stopPropagation()}
                        >
                          View in Year →
                        </Link>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-slate-600">
                          {yearData.completed} / {yearData.gifts.length}{' '}
                          completed
                        </span>
                        <span className="text-right">
                          <SpentOfPlanned
                            {...moneyTotals(yearData.gifts)}
                            className="font-bold text-slate-800"
                          />
                        </span>
                      </div>
                    </div>
                  </button>

                  {!isCollapsed && (
                    <div className="px-6 pb-6 space-y-3 border-t border-slate-200 pt-4">
                      {yearData.gifts.map((gift) => (
                        <Gift key={gift.id} {...gift} showCategory />
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
