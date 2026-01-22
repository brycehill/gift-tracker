import prisma from '../../../lib/prisma'
import Link from 'next/link'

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
  const totalSpent = gifts.reduce(
    (sum, gift) => sum + Number(gift.price || 0),
    0,
  )
  const completionRate =
    totalGifts > 0 ? Math.round((completedGifts / totalGifts) * 100) : 0

  // Group gifts by recipient
  const giftsByRecipient = gifts.reduce((acc, gift) => {
    const recipientName = gift.recipient.name
    if (!acc[recipientName]) {
      acc[recipientName] = {
        name: recipientName,
        group: gift.recipient.group || 'Extended Family',
        gifts: [],
        total: 0,
        completed: 0,
      }
    }
    acc[recipientName].gifts.push(gift)
    acc[recipientName].total += Number(gift.price || 0)
    if (gift.completed) acc[recipientName].completed += 1
    return acc
  }, {})

  const allRecipientStats = Object.values(giftsByRecipient).sort(
    (a, b) => b.total - a.total,
  )
  const kidsStats = allRecipientStats.filter((r) => r.group === 'Kids')
  const extendedFamilyStats = allRecipientStats.filter(
    (r) => r.group === 'Extended Family',
  )

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">🎁</span>
            <div>
              <p className="text-sm text-slate-600">Total Gifts</p>
              <p className="text-3xl font-bold text-slate-800">{totalGifts}</p>
            </div>
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-accent-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">✅</span>
            <div>
              <p className="text-sm text-slate-600">Completed</p>
              <p className="text-3xl font-bold text-slate-800">
                {completedGifts}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">💰</span>
            <div>
              <p className="text-sm text-slate-600">Total Spent</p>
              <p className="text-3xl font-bold text-slate-800">
                ${totalSpent.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">📊</span>
            <div>
              <p className="text-sm text-slate-600">Progress</p>
              <p className="text-3xl font-bold text-slate-800">
                {completionRate}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {totalGifts > 0 && (
        <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 p-6">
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
        <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Breakdown by Recipient
          </h3>

          {/* Kids Section */}
          {kidsStats.length > 0 && (
            <div className="mb-6">
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3 px-2">
                Kids
              </h4>
              <div className="space-y-3">
                {kidsStats.map((recipient) => (
                  <Link
                    key={recipient.name}
                    href={`/year/${yearName}/recipient/${encodeURIComponent(recipient.name.toLowerCase())}`}
                    className="block p-4 bg-slate-50 hover:bg-accent-50 rounded-lg border border-slate-200 hover:border-accent-300 transition-all group"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-semibold text-slate-800 group-hover:text-accent-700">
                          {recipient.name}
                        </p>
                        <p className="text-sm text-slate-600">
                          {recipient.gifts.length}{' '}
                          {recipient.gifts.length === 1 ? 'gift' : 'gifts'} ·{' '}
                          {recipient.completed} completed
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-slate-800">
                          ${recipient.total.toFixed(2)}
                        </p>
                        <p className="text-xs text-slate-500">
                          {recipient.gifts.length > 0
                            ? Math.round(
                                (recipient.completed / recipient.gifts.length) *
                                  100,
                              )
                            : 0}
                          % done
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Extended Family Section */}
          {extendedFamilyStats.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3 px-2">
                Extended Family
              </h4>
              <div className="space-y-3">
                {extendedFamilyStats.map((recipient) => (
                  <Link
                    key={recipient.name}
                    href={`/year/${yearName}/recipient/${encodeURIComponent(recipient.name.toLowerCase())}`}
                    className="block p-4 bg-slate-50 hover:bg-accent-50 rounded-lg border border-slate-200 hover:border-accent-300 transition-all group"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-semibold text-slate-800 group-hover:text-accent-700">
                          {recipient.name}
                        </p>
                        <p className="text-sm text-slate-600">
                          {recipient.gifts.length}{' '}
                          {recipient.gifts.length === 1 ? 'gift' : 'gifts'} ·{' '}
                          {recipient.completed} completed
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-slate-800">
                          ${recipient.total.toFixed(2)}
                        </p>
                        <p className="text-xs text-slate-500">
                          {recipient.gifts.length > 0
                            ? Math.round(
                                (recipient.completed / recipient.gifts.length) *
                                  100,
                              )
                            : 0}
                          % done
                        </p>
                      </div>
                    </div>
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
