import prisma from '../../../lib/prisma';

export default async function handle(req, res) {
  const { id } = req.query;

  if (req.method === 'DELETE') {
    try {
      // First delete all gifts associated with this collection
      await prisma.gift.deleteMany({
        where: { collectionId: Number(id) },
      });
      
      // Then delete the collection itself
      const result = await prisma.collection.delete({
        where: { id: Number(id) },
      });
      
      return res.json(result);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
}
