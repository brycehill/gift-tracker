import prisma from '../../../lib/prisma'
import {
  findRecipientWithSameName,
  normalizeName,
} from '../../../lib/recipients'

export default async function handle(req, res) {
  if (req.method === 'POST') {
    const name = normalizeName(req.body.name)
    const { group } = req.body

    if (!name) {
      return res.status(400).json({ error: 'Name cannot be empty' })
    }

    // Names must be unique ignoring case (pages are looked up that way)
    const existing = await findRecipientWithSameName(name)
    if (existing) {
      return res
        .status(400)
        .json({ error: `Recipient "${existing.name}" already exists` })
    }

    const result = await prisma.recipient.create({
      data: {
        name,
        group: group || 'Extended Family',
      },
    })
    return res.json(result)
  }

  if (req.method === 'GET') {
    const recipients = await prisma.recipient.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { gifts: true },
        },
      },
    })
    return res.json(recipients)
  }
}
