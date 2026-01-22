import prisma from '../../../lib/prisma';

export default async function handle(req, res) {
  const { id } = req.query;

  if (req.method === 'PUT') {
    try {
      const { completed, name, price, notes, isGiftIdea } = req.body;
      
      // Build update data object with only provided fields
      const updateData = {};
      if (completed !== undefined) updateData.completed = completed;
      if (name !== undefined) updateData.name = name;
      if (price !== undefined) updateData.price = price;
      if (notes !== undefined) updateData.notes = notes;
      if (isGiftIdea !== undefined) updateData.isGiftIdea = isGiftIdea;
      if ('collectionId' in req.body) updateData.collectionId = req.body.collectionId;
      
      const gift = await prisma.gift.update({
        where: { id: Number(id) },
        data: updateData,
      });

      return res.json(gift);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  } else if (req.method === 'DELETE') {
    try {
      const gift = await prisma.gift.delete({
        where: { id: Number(id) },
      });

      return res.json(gift);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
}
