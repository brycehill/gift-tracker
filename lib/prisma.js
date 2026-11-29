import { PrismaClient } from '@prisma/client'

// Reuse a single client across dev hot reloads to avoid exhausting connections
const globalForPrisma = globalThis

const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export default prisma
