import prisma from '../../../lib/prisma';

export default async function handle(req, res) {
  if (req.method === 'POST') {
    try {
      const { recipientId, collectionId, content } = req.body;
      
      // Upsert (create or update) the note
      const result = await prisma.recipientNote.upsert({
        where: {
          recipientId_collectionId: {
            recipientId,
            collectionId,
          },
        },
        update: {
          content,
          updatedAt: new Date(),
        },
        create: {
          recipientId,
          collectionId,
          content,
        },
      });
      
      return res.json(result);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
}
