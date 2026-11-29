import prisma from '../../../../../lib/prisma'
import Link from 'next/link'
import RecipientClient from './RecipientClient'
import RecipientNameEditor from '../../../../components/RecipientNameEditor'
import SpentOfPlanned from '../../../../components/SpentOfPlanned'
import { moneyTotals } from '../../../../../lib/money'

export default async function RecipientPage({ params }) {
  const { recipientId: recipientName, id: yearName } = await params

  // Decode the recipient name from the URL
  const decodedRecipientName = decodeURIComponent(recipientName)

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

  // Find the recipient by name (case-insensitive)
  const allRecipients = await prisma.recipient.findMany()
  const recipient = allRecipients.find(
    (r) => r.name.toLowerCase() === decodedRecipientName.toLowerCase(),
  )

  if (!recipient) {
    return (
      <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-red-200 p-8 text-center">
        <p className="text-slate-600">Recipient not found</p>
      </div>
    )
  }

  // Get gifts (not gift ideas)
  const gifts = await prisma.gift.findMany({
    where: {
      recipientId: recipient.id,
      collectionId: collection.id,
      isGiftIdea: false,
    },
    orderBy: {
      id: 'desc',
    },
  })

  // Get gift ideas (global, not tied to year)
  const giftIdeas = await prisma.gift.findMany({
    where: {
      recipientId: recipient.id,
      isGiftIdea: true,
    },
    orderBy: {
      id: 'desc',
    },
  })

  // Get note for this recipient/year
  const note = await prisma.recipientNote.findUnique({
    where: {
      recipientId_collectionId: {
        recipientId: recipient.id,
        collectionId: collection.id,
      },
    },
  })

  // Calculate stats
  const { spent, planned } = moneyTotals(gifts)
  const completed = gifts.filter((g) => g.completed).length

  // Convert Decimal to number for Client Components
  const serializedGifts = gifts.map((gift) => ({
    ...gift,
    price: Number(gift.price || 0),
  }))

  const serializedGiftIdeas = giftIdeas.map((gift) => ({
    ...gift,
    price: Number(gift.price || 0),
  }))

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <Link
        href={`/year/${yearName}`}
        className="inline-flex items-center text-slate-600 hover:text-accent-600 transition-colors group"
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
        Back to {yearName} Dashboard
      </Link>
      {/* Header */}
      <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-3 sm:mb-4">
          <RecipientNameEditor
            id={recipient.id}
            name={recipient.name}
            yearName={yearName}
          />
          <Link
            href={`/recipient/${encodeURIComponent(recipient.name.toLowerCase())}`}
            className="flex-shrink-0 text-sm text-accent-600 hover:text-accent-700 underline flex items-center gap-1"
          >
            View all years
            <svg
              className="w-4 h-4"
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
          </Link>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-slate-600">Total:</span>
            <span className="font-semibold text-slate-800">
              {gifts.length} gifts
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-600">Completed:</span>
            <span className="font-semibold text-slate-800">{completed}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-600">Spent:</span>
            <SpentOfPlanned
              inline
              spent={spent}
              planned={planned}
              className="font-bold text-slate-800"
              subClassName="text-slate-500"
            />
          </div>
        </div>
      </div>

      {/* Three sections: Gift List, Gift Ideas, Notes */}
      <RecipientClient
        recipient={recipient}
        collection={collection}
        initialGifts={serializedGifts}
        initialGiftIdeas={serializedGiftIdeas}
        initialNote={note}
      />
    </div>
  )
}
