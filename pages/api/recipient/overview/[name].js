import prisma from '../../../../lib/prisma';

export default async function handle(req, res) {
  const { name: recipientName } = req.query;
  const decodedRecipientName = decodeURIComponent(recipientName);

  try {
    // Find the recipient (case-insensitive)
    const allRecipients = await prisma.recipient.findMany();
    const recipient = allRecipients.find(
      r => r.name.toLowerCase() === decodedRecipientName.toLowerCase()
    );

    if (!recipient) {
      return res.status(404).json({ error: 'Recipient not found' });
    }

    // Get all gifts for this recipient across all years (exclude gift ideas)
    const gifts = await prisma.gift.findMany({
      where: { 
        recipientId: recipient.id,
        isGiftIdea: false,
        collectionId: { not: null },
      },
      include: {
        collection: true,
      },
      orderBy: [
        { collection: { name: 'desc' } },
        { id: 'desc' },
      ],
    });

    // Group gifts by year
    const giftsByYear = gifts.reduce((acc, gift) => {
      const yearName = gift.collection.name;
      if (!acc[yearName]) {
        acc[yearName] = {
          name: yearName,
          collectionId: gift.collection.id,
          gifts: [],
          total: 0,
          completed: 0,
        };
      }
      acc[yearName].gifts.push(gift);
      acc[yearName].total += Number(gift.price || 0);
      if (gift.completed) acc[yearName].completed += 1;
      return acc;
    }, {});

    const yearStats = Object.values(giftsByYear);

    return res.json({ recipient, yearStats });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
