import prisma from '../../../lib/prisma';

export default async function handle(req, res) {
  if (req.method === 'POST') {
    const { name } = JSON.parse(req.body);
    const result = await prisma.collection.create({ data: { name } });
    return res.json(result);
  }
}
