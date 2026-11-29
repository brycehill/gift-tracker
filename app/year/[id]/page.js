import prisma from '../../../lib/prisma'
import Link from 'next/link'
import { formatMoney, moneyTotals } from '../../../lib/money'
import SpentOfPlanned from '../../components/SpentOfPlanned'

export default async function YearDashboard({ params }) {
  const { id: yearName } = await params

  // Find the collection by name to get its ID
  const collection = await prisma.collection.findFirst({
    where: { name: yearName },
  })

  if (!collection) {
    return (
      <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-red-200 p-8 text-center">
        <p className="text-slate-600">Year not found</p>
      </div>
    )
  }

  // Get all gifts for this year with recipient info (exclude gift ideas)
  const gifts = await prisma.gift.findMany({
    where: {
      collectionId: collection.id,
      isGiftIdea: false,
    },
    include: {
      recipient: true,
    },
  })

  // Calculate stats
  const totalGifts = gifts.length
  const completedGifts = gifts.filter((g) => g.completed).length
  const { spent, planned } = moneyTotals(gifts)
  const completionRate =
    totalGifts > 0 ? Math.round((completedGifts / totalGifts) * 100) : 0

  // Group gifts by recipient
  const giftsByRecipient = gifts.reduce((acc, gift) => {
    const recipientName = gift.recipient.name
    if (!acc[recipientName]) {
      acc[recipientName] = {
        name: recipientName,
        gifts: [],
        total: 0,
        spent: 0,
        completed: 0,
      }
    }
    acc[recipientName].gifts.push(gift)
    acc[recipientName].total += Number(gift.price || 0)
    if (gift.completed) {
      acc[recipientName].completed += 1
      acc[recipientName].spent += Number(gift.price || 0)
    }
    return acc
  }, {})

  const allRecipientStats = Object.values(giftsByRecipient).map((r) => ({
    ...r,
    left: r.gifts.length - r.completed,
    toGo: r.total - r.spent,
  }))
  // Most left to buy first (by gift count, then money still to spend)
  const stillToBuy = allRecipientStats
    .filter((r) => r.left > 0)
    .sort((a, b) => b.left - a.left || b.toGo - a.toGo)
  const allBought = allRecipientStats
    .filter((r) => r.left === 0)
    .sort((a, b) => a.name.localeCompare(b.name))
  const recipientHref = (name) =>
    `/year/${yearName}/recipient/${encodeURIComponent(name.toLowerCase())}`

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 p-4 sm:p-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">🎁</span>
            <div>
              <p className="text-sm text-slate-600">Total Gifts</p>
              <p className="text-2xl sm:text-3xl font-bold text-slate-800">
                {totalGifts}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-accent-200 p-4 sm:p-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">✅</span>
            <div>
              <p className="text-sm text-slate-600">Completed</p>
              <p className="text-2xl sm:text-3xl font-bold text-slate-800">
                {completedGifts}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 p-4 sm:p-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">💰</span>
            <div>
              <p className="text-sm text-slate-600">Spent</p>
              <SpentOfPlanned
                spent={spent}
                planned={planned}
                className="text-2xl sm:text-3xl font-bold text-slate-800"
              />
            </div>
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 p-4 sm:p-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">📊</span>
            <div>
              <p className="text-sm text-slate-600">Progress</p>
              <p className="text-2xl sm:text-3xl font-bold text-slate-800">
                {completionRate}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {totalGifts > 0 && (
        <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Shopping Progress
          </h3>
          <div className="w-full bg-slate-200 rounded-full h-6 shadow-inner">
            <div
              className="bg-primary-600 h-6 rounded-full transition-all shadow-sm flex items-center justify-end pr-3"
              style={{ width: `${completionRate}%` }}
            >
              {completionRate > 10 && (
                <span className="text-white text-sm font-semibold">
                  {completionRate}%
                </span>
              )}
            </div>
          </div>
          <p className="text-sm text-slate-600 mt-2">
            {completedGifts} of {totalGifts} gifts purchased
          </p>
        </div>
      )}

      {/* Recipients Breakdown */}
      {allRecipientStats.length > 0 ? (
        <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Left to buy
          </h3>

          {stillToBuy.length === 0 ? (
            <p className="text-sm text-slate-600 mb-4">
              🎉 Everything on the list is bought!
            </p>
          ) : (
            <div className="space-y-2">
              {stillToBuy.map((r) => (
                <Link
                  key={r.name}
                  href={recipientHref(r.name)}
                  className="flex items-center justify-between gap-3 px-4 py-3 bg-slate-50 hover:bg-accent-50 rounded-lg border border-slate-200 hover:border-accent-300 transition-all group"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 group-hover:text-accent-700 truncate">
                      {r.name}
                    </p>
                    <p className="text-sm text-slate-600">
                      <span className="font-semibold text-slate-800">
                        {r.left}
                      </span>{' '}
                      of {r.gifts.length} left
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-slate-800 tabular-nums">
                      {formatMoney(r.toGo)}
                    </p>
                    <p className="text-xs text-slate-500">to go</p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {allBought.length > 0 && (
            <div className="mt-6">
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 px-1">
                All bought ✓
              </h4>
              <div className="flex flex-wrap gap-2">
                {allBought.map((r) => (
                  <Link
                    key={r.name}
                    href={recipientHref(r.name)}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-primary-50 border border-primary-200 text-sm text-primary-800 hover:bg-primary-100 transition-colors"
                  >
                    <span className="font-medium">{r.name}</span>
                    <span className="text-primary-700 tabular-nums">
                      {formatMoney(r.spent)}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-red-200 p-12 text-center">
          <div className="text-6xl mb-4">🎁</div>
          <h3 className="text-xl font-semibold text-slate-800 mb-2">
            No gifts yet
          </h3>
          <p className="text-slate-600 mb-6">
            Start adding gifts for your recipients
          </p>
          <Link
            href="/import"
            className="inline-block px-6 py-3 bg-green-700 text-white rounded-lg hover:bg-green-800 transition-colors font-semibold"
          >
            Add Gifts
          </Link>
        </div>
      )}
    </div>
  )
}
