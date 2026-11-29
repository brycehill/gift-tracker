import prisma from '../../../lib/prisma'
import Link from 'next/link'
import { RECIPIENT_GROUPS, groupOf } from '../../../lib/groups'
import AddRecipientButton from '../../components/AddRecipientButton'
import RecipientsPanel from '../../components/RecipientsPanel'
import RecipientSidebarList, {
  ShowAllRecipientsToggle,
} from '../../components/RecipientSidebarList'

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

  // Purchased (completed) gifts per recipient this year
  const completed = await prisma.gift.groupBy({
    by: ['recipientId'],
    where: { collectionId: collection.id, isGiftIdea: false, completed: true },
    _count: { _all: true },
  })
  const completedByRecipient = Object.fromEntries(
    completed.map((c) => [c.recipientId, c._count._all]),
  )

  return {
    collectionName: collection.name,
    collectionId: collection.id,
    recipients: recipients.map((r) => ({
      ...r,
      completedCount: completedByRecipient[r.id] ?? 0,
    })),
  }
}

export default async function YearLayout({ children, params }) {
  const { id } = await params
  const { collectionName, recipients } = await getCollectionData(id)
  const sidebarGroups = RECIPIENT_GROUPS.map((group) => ({
    group,
    members: recipients
      .filter((r) => groupOf(r) === group)
      .map((r) => ({
        id: r.id,
        name: r.name,
        giftCount: r._count.gifts,
        completedCount: r.completedCount,
      })),
  })).filter(({ members }) => members.length > 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-green-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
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
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-800">
              🎁 {collectionName}
            </h1>
          </div>
        </div>

        {/* Main Layout: stacked on phones, sidebar + content on desktop */}
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          <RecipientsPanel
            names={recipients.map((r) => r.name)}
            header={
              <div className="hidden lg:flex items-center justify-between gap-2 mb-3">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <span>👥</span> Recipients
                </h2>
                <ShowAllRecipientsToggle />
              </div>
            }
          >
            <div className="lg:hidden flex justify-end mb-3">
              <ShowAllRecipientsToggle />
            </div>

            {/* Add Recipient Button */}
            <div className="mb-4">
              <AddRecipientButton />
            </div>

            {recipients.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-4">
                No recipients yet - add one above!
              </p>
            ) : (
              <RecipientSidebarList yearId={id} groups={sidebarGroups} />
            )}
          </RecipientsPanel>

          {/* Main Content */}
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </div>
  )
}
