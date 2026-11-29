import Link from 'next/link'
import prisma from '../lib/prisma'
import Card from './components/Card'
import Button from './components/Button'
import SpentOfPlanned from './components/SpentOfPlanned'
import { moneyTotals } from '../lib/money'

// Always read fresh data from the DB rather than prerendering at build time
export const dynamic = 'force-dynamic'

export default async function Home() {
  // Get collections with stats (exclude gift ideas)
  const collections = await prisma.collection.findMany({
    orderBy: { name: 'desc' },
    include: {
      gifts: {
        where: {
          isGiftIdea: false,
        },
        select: {
          price: true,
          completed: true,
        },
      },
    },
  })

  // Calculate stats for each collection
  const currentYear = new Date().getFullYear().toString()

  const collectionsWithStats = collections.map((collection) => {
    const totalGifts = collection.gifts.length
    const completedGifts = collection.gifts.filter((g) => g.completed).length
    const { spent, planned } = moneyTotals(collection.gifts)
    const completionRate =
      totalGifts > 0 ? Math.round((completedGifts / totalGifts) * 100) : 0

    const isCurrentYear = collection.name === currentYear
    const isPastYear = parseInt(collection.name) < parseInt(currentYear)

    return {
      ...collection,
      isCurrentYear,
      isPastYear,
      stats: {
        totalGifts,
        completedGifts,
        spent,
        planned,
        completionRate,
      },
    }
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-green-50">
      {/* Decorative snowflakes */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-20">
        <div className="absolute top-10 left-10 text-4xl animate-pulse">❄️</div>
        <div className="absolute top-20 right-20 text-3xl animate-pulse delay-100">
          ❄️
        </div>
        <div className="absolute top-40 left-1/4 text-2xl animate-pulse delay-200">
          ❄️
        </div>
        <div className="absolute top-60 right-1/3 text-3xl animate-pulse delay-300">
          ❄️
        </div>
        <div className="absolute bottom-20 left-1/3 text-4xl animate-pulse delay-150">
          ❄️
        </div>
        <div className="absolute bottom-40 right-10 text-2xl animate-pulse delay-250">
          ❄️
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12 relative">
        {/* Header */}
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-5xl font-bold text-slate-800 mb-2">
              🎄 Gift Tracker
            </h1>
            <p className="text-slate-600 text-lg">
              Keep track of all your Christmas shopping ✨
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/admin">
              <Button variant="primary">Admin</Button>
            </Link>
          </div>
        </div>

        {/* Year Grid */}
        {collections.length === 0 ? (
          <div className="text-center py-16 bg-white/80 backdrop-blur rounded-2xl shadow-lg border-2 border-red-200">
            <div className="text-8xl mb-4">🎄</div>
            <h2 className="text-3xl font-bold text-green-800 mb-3">
              No years yet!
            </h2>
            <p className="text-slate-700 mb-6 text-lg">
              Start tracking your holiday gifts 🎁
            </p>
            <Link
              href="/import"
              className="inline-block px-8 py-4 bg-green-700 text-white rounded-xl hover:bg-green-800 transition-all shadow-lg hover:shadow-xl font-semibold text-lg"
            >
              Add Your First Year
            </Link>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Current Year Section */}
            {collectionsWithStats
              .filter((c) => c.isCurrentYear)
              .map((c) => (
                <Link
                  key={c.id}
                  href={`year/${c.name}`}
                  className="group block"
                >
                  <div className="bg-gradient-to-br from-primary-100 to-red-100 backdrop-blur rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 p-8 border-3 border-primary-500 ring-2 ring-primary-400 ring-offset-2 hover:ring-offset-4 hover:-translate-y-1 relative overflow-hidden">
                    {/* Year Title */}
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <span className="text-4xl">🎁</span>
                        <h2 className="text-5xl font-bold text-slate-800">
                          {c.name}
                        </h2>
                        <span className="px-3 py-1.5 bg-accent-600 text-white text-sm font-semibold rounded-full">
                          CURRENT YEAR
                        </span>
                      </div>
                      <svg
                        className="w-8 h-8 text-primary-600 group-hover:translate-x-1 transition-all"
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
                    </div>

                    {/* Stats Grid */}
                    {c.stats.totalGifts > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                        <div className="flex flex-col py-3 px-4 bg-red-50 rounded-xl">
                          <span className="text-sm text-red-700 font-medium mb-1">
                            🎁 Total Gifts
                          </span>
                          <span className="text-3xl font-bold text-red-900">
                            {c.stats.totalGifts}
                          </span>
                        </div>

                        <div className="flex flex-col py-3 px-4 bg-primary-50 rounded-xl">
                          <span className="text-sm text-slate-600 font-medium mb-1">
                            ✅ Completed
                          </span>
                          <span className="text-3xl font-bold text-slate-800">
                            {c.stats.completedGifts}
                          </span>
                        </div>

                        <div className="flex flex-col py-3 px-4 bg-amber-50 rounded-xl">
                          <span className="text-sm text-amber-700 font-medium mb-1">
                            💰 Spent
                          </span>
                          <SpentOfPlanned
                            spent={c.stats.spent}
                            planned={c.stats.planned}
                            className="text-2xl sm:text-3xl font-bold text-amber-900"
                            subClassName="text-xs font-medium text-amber-700"
                          />
                        </div>

                        <div className="flex flex-col py-3 px-4 bg-blue-50 rounded-xl">
                          <span className="text-sm text-blue-700 font-medium mb-1">
                            📊 Progress
                          </span>
                          <span className="text-3xl font-bold text-blue-900">
                            {c.stats.completionRate}%
                          </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="col-span-full pt-2">
                          <div className="w-full bg-slate-200 rounded-full h-4 shadow-inner">
                            <div
                              className="bg-gradient-to-r from-primary-500 to-primary-600 h-4 rounded-full transition-all shadow-sm"
                              style={{ width: `${c.stats.completionRate}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-12 bg-slate-50 rounded-xl">
                        <p className="text-slate-500 text-lg">
                          🎄 No gifts yet - start shopping!
                        </p>
                      </div>
                    )}
                  </div>
                </Link>
              ))}

            {/* Past Years Section */}
            <div>
              <h3 className="text-2xl font-bold text-slate-700 mb-4 flex items-center gap-2">
                <span>📚</span> Past Years
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {collectionsWithStats
                  .filter((c) => !c.isCurrentYear)
                  .map((c) => {
                    const cardClasses = c.isPastYear
                      ? 'bg-white/60 border-slate-200 opacity-70 hover:opacity-100'
                      : 'bg-white/90 border-red-200'

                    return (
                      <Link
                        key={c.id}
                        href={`year/${c.name}`}
                        className="group block"
                      >
                        <div
                          className={`backdrop-blur rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 p-6 border-2 hover:border-green-400 hover:-translate-y-2 relative overflow-hidden ${cardClasses}`}
                        >
                          {/* Year Title */}
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                              <span className="text-2xl">🎁</span>
                              <h2 className="text-3xl font-bold text-slate-800 group-hover:text-green-700 transition-colors">
                                {c.name}
                              </h2>
                            </div>
                            <svg
                              className="w-6 h-6 text-slate-400 group-hover:text-primary-600 group-hover:translate-x-1 transition-all"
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
                          </div>

                          {/* Stats */}
                          {c.stats.totalGifts > 0 ? (
                            <div className="space-y-3">
                              <div className="flex justify-between items-center py-2 px-3 bg-red-50 rounded-lg">
                                <span className="text-sm text-red-800 font-medium">
                                  🎁 Total Gifts
                                </span>
                                <span className="font-bold text-red-900">
                                  {c.stats.totalGifts}
                                </span>
                              </div>

                              <div className="flex justify-between items-center py-2 px-3 bg-primary-50 rounded-lg">
                                <span className="text-sm text-slate-600 font-medium">
                                  ✅ Completed
                                </span>
                                <span className="font-bold text-slate-800">
                                  {c.stats.completedGifts} /{' '}
                                  {c.stats.totalGifts}
                                </span>
                              </div>

                              <div className="flex justify-between items-center py-2 px-3 bg-amber-50 rounded-lg">
                                <span className="text-sm text-amber-800 font-medium">
                                  💰 Spent
                                </span>
                                <span className="text-right">
                                  <SpentOfPlanned
                                    spent={c.stats.spent}
                                    planned={c.stats.planned}
                                    className="font-bold text-amber-900"
                                    subClassName="text-xs font-medium text-amber-700"
                                  />
                                </span>
                              </div>

                              {/* Progress Bar */}
                              <div className="pt-2">
                                <div className="flex justify-between items-center mb-2">
                                  <span className="text-xs text-slate-600 font-medium">
                                    Shopping Progress
                                  </span>
                                  <span className="text-sm font-semibold text-slate-700">
                                    {c.stats.completionRate}%
                                  </span>
                                </div>
                                <div className="w-full bg-slate-200 rounded-full h-3 shadow-inner">
                                  <div
                                    className="bg-primary-600 h-3 rounded-full transition-all shadow-sm"
                                    style={{
                                      width: `${c.stats.completionRate}%`,
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="text-center py-8 bg-slate-50 rounded-lg">
                              <p className="text-slate-500 text-sm">
                                🎄 No gifts yet - start shopping!
                              </p>
                            </div>
                          )}
                        </div>
                      </Link>
                    )
                  })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
