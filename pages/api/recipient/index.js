import prisma from '../../../lib/prisma';

export default async function handle(req, res) {
  if (req.method === 'POST') {
    const { name, group } = req.body;
    
    // Check if recipient already exists
    const existing = await prisma.recipient.findFirst({
      where: { name },
    });
    
    if (existing) {
      return res.status(400).json({ error: `Recipient "${name}" already exists` });
    }
    
    const result = await prisma.recipient.create({
      data: { 
        name,
        group: group || 'Extended Family',
      },
    });
    return res.json(result);
  }
  
  if (req.method === 'GET') {
    const recipients = await prisma.recipient.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { gifts: true }
        }
      }
    });
    return res.json(recipients);
  }
}
