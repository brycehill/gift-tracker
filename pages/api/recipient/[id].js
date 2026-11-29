import prisma from '../../../lib/prisma'
import {
  findRecipientWithSameName,
  normalizeName,
} from '../../../lib/recipients'

export default async function handle(req, res) {
  const { id } = req.query

  if (req.method === 'PUT') {
    try {
      const { group, name } = req.body

      const updateData = {}
      if (group !== undefined) updateData.group = group
      if (name !== undefined) {
        const cleanName = normalizeName(name)
        if (!cleanName) {
          return res.status(400).json({ error: 'Name cannot be empty' })
        }
        // Names must be unique ignoring case (pages are looked up that way)
        const existing = await findRecipientWithSameName(cleanName, Number(id))
        if (existing) {
          return res
            .status(400)
            .json({ error: `Recipient "${existing.name}" already exists` })
        }
        updateData.name = cleanName
      }

      const result = await prisma.recipient.update({
        where: { id: Number(id) },
        data: updateData,
      })

      return res.json(result)
    } catch (error) {
      return res.status(500).json({ error: error.message })
    }
  }

  if (req.method === 'DELETE') {
    try {
      // First delete all gifts associated with this recipient
      await prisma.gift.deleteMany({
        where: { recipientId: Number(id) },
      })

      // Then delete the recipient itself
      const result = await prisma.recipient.delete({
        where: { id: Number(id) },
      })

      return res.json(result)
    } catch (error) {
      return res.status(500).json({ error: error.message })
    }
  }
}
