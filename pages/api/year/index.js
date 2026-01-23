import prisma from '../../../lib/prisma'

export default async function handle(req, res) {
  if (req.method === 'GET') {
    const collections = await prisma.collection.findMany({
      include: {
        _count: {
          select: { gifts: true }
        }
      },
      orderBy: {
        name: 'desc'
      }
    })
    return res.json(collections)
  }
  
  if (req.method === 'POST') {
    const { name } = JSON.parse(req.body)
    const result = await prisma.collection.create({ data: { name } })
    return res.json(result)
  }
}
