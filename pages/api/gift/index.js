import prisma from '../../../lib/prisma'

export default async function handle(req, res) {
  if (req.method === 'POST') {
    try {
      const {
        name,
        recipientId,
        collectionId,
        price,
        completed,
        notes,
        isGiftIdea,
        category,
      } = req.body

      const result = await prisma.gift.create({
        data: {
          name,
          recipientId,
          collectionId: collectionId || null,
          price: price || 0,
          completed: completed || false,
          notes: notes || null,
          isGiftIdea: isGiftIdea || false,
          category: category || null,
        },
      })
      return res.json(result)
    } catch (error) {
      return res.status(500).json({ error: error.message })
    }
  }

  if (req.method === 'GET') {
    const gifts = await prisma.gift.findMany({
      include: {
        recipient: true,
        collection: true,
      },
      orderBy: { id: 'desc' },
    })
    return res.json(gifts)
  }
}
