import prisma from '../../../lib/prisma'
import Link from 'next/link'
import AddRecipientButton from '../../components/AddRecipientButton'

const getCollectionData = async (yearName) => {
  const collection = await prisma.collection.findFirst({
    where: { name: yearName },
  })

  if (!collection) {
    return { collectionName: yearName, recipients: [], collectionId: null }
  }

  const recipients = await prisma.recipient.findMany({
    include: {
      _count: {
        select: {
          gifts: {
            where: {
              collectionId: collection.id,
              isGiftIdea: false,
            },
          },
        },
      },
    },
  })

  return {
    collectionName: collection.name,
    collectionId: collection.id,
    recipients,
  }
}

export default async function YearLayout({ children, params }) {
  const { id } = await params
  const { collectionName, recipients } = await getCollectionData(id)

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-green-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center text-slate-600 hover:text-accent-600 transition-colors mb-4 group"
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
            Back to all years
          </Link>

          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-bold text-slate-800">
              🎁 {collectionName}
            </h1>
          </div>
        </div>

        {/* Main Layout */}
        <div className="flex gap-8">
          {/* Sidebar - Recipients */}
          <aside className="w-72 flex-shrink-0">
            <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 p-6 sticky top-8">
              <h2 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
                <span>👥</span> Recipients
              </h2>

              {/* Add Recipient Button */}
              <div className="mb-4">
                <AddRecipientButton />
              </div>

              {recipients.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">
                  No recipients yet - add one above!
                </p>
              ) : (
                <>
                  {/* Kids Section */}
                  {recipients.filter((r) => r.group === 'Kids').length > 0 && (
                    <div className="mb-6 pb-6 border-b-2 border-slate-200">
                      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3 px-2">
                        Kids
                      </h3>
                      <nav className="space-y-2">
                        {recipients
                          .filter((r) => r.group === 'Kids')
                          .map((recipient) => {
                            const noGifts = recipient._count.gifts === 0
                            return (
                              <Link
                                key={recipient.id}
                                href={`/year/${id}/recipient/${encodeURIComponent(recipient.name.toLowerCase())}`}
                                className={`block px-4 py-3 rounded-lg transition-all ${
                                  noGifts
                                    ? 'bg-slate-50 hover:bg-slate-100 border border-slate-300'
                                    : 'bg-white hover:bg-slate-50 border border-slate-300'
                                }`}
                              >
                                <div className="flex justify-between items-center">
                                  <span
                                    className={`font-medium ${noGifts ? 'text-slate-600' : 'text-slate-800'}`}
                                  >
                                    {recipient.name}
                                  </span>
                                  <span
                                    className={`text-sm font-semibold min-w-[28px] h-7 flex items-center justify-center rounded-full ${
                                      noGifts
                                        ? 'bg-slate-200 text-slate-600'
                                        : 'bg-slate-700 text-white'
                                    }`}
                                  >
                                    {recipient._count.gifts}
                                  </span>
                                </div>
                              </Link>
                            )
                          })}
                      </nav>
                    </div>
                  )}

                  {/* Extended Family Section */}
                  {recipients.filter((r) => r.group === 'Extended Family')
                    .length > 0 && (
                    <div>
                      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 px-2">
                        Extended Family
                      </h3>
                      <nav className="space-y-2">
                        {recipients
                          .filter((r) => r.group === 'Extended Family')
                          .map((recipient) => {
                            const noGifts = recipient._count.gifts === 0
                            return (
                              <Link
                                key={recipient.id}
                                href={`/year/${id}/recipient/${encodeURIComponent(recipient.name.toLowerCase())}`}
                                className={`block px-4 py-3 rounded-lg transition-all ${
                                  noGifts
                                    ? 'bg-slate-50 hover:bg-slate-100 border border-slate-300'
                                    : 'bg-white hover:bg-slate-50 border border-slate-300'
                                }`}
                              >
                                <div className="flex justify-between items-center">
                                  <span
                                    className={`font-medium ${noGifts ? 'text-slate-600' : 'text-slate-800'}`}
                                  >
                                    {recipient.name}
                                  </span>
                                  <span
                                    className={`text-sm font-semibold min-w-[28px] h-7 flex items-center justify-center rounded-full ${
                                      noGifts
                                        ? 'bg-slate-200 text-slate-600'
                                        : 'bg-slate-700 text-white'
                                    }`}
                                  >
                                    {recipient._count.gifts}
                                  </span>
                                </div>
                              </Link>
                            )
                          })}
                      </nav>
                    </div>
                  )}
                </>
              )}
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">{children}</main>
        </div>
      </div>
    </div>
  )
}
