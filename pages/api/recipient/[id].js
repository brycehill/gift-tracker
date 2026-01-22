import prisma from '../../../lib/prisma';

export default async function handle(req, res) {
  const { id } = req.query;

  if (req.method === 'PUT') {
    try {
      const { group, name } = req.body;
      
      const updateData = {};
      if (group !== undefined) updateData.group = group;
      if (name !== undefined) {
        // Check if new name already exists
        const existing = await prisma.recipient.findFirst({
          where: { 
            name,
            NOT: { id: Number(id) }
          },
        });
        if (existing) {
          return res.status(400).json({ error: `Recipient "${name}" already exists` });
        }
        updateData.name = name;
      }
      
      const result = await prisma.recipient.update({
        where: { id: Number(id) },
        data: updateData,
      });
      
      return res.json(result);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === 'DELETE') {
    try {
      // First delete all gifts associated with this recipient
      await prisma.gift.deleteMany({
        where: { recipientId: Number(id) },
      });
      
      // Then delete the recipient itself
      const result = await prisma.recipient.delete({
        where: { id: Number(id) },
      });
      
      return res.json(result);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
}
