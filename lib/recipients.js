import prisma from './prisma'

// Recipient pages are looked up by name case-insensitively, so names must be
// unique ignoring case and surrounding whitespace ("Paisley" == " paisley ").
export const normalizeName = (name) =>
  String(name ?? '')
    .trim()
    .replace(/\s+/g, ' ')

export async function findRecipientWithSameName(name, excludeId = null) {
  const target = normalizeName(name).toLowerCase()
  const recipients = await prisma.recipient.findMany({
    select: { id: true, name: true },
  })
  return (
    recipients.find(
      (r) =>
        r.id !== excludeId && normalizeName(r.name).toLowerCase() === target,
    ) ?? null
  )
}
