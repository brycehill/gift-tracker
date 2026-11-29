// SQLite backups for the gift tracker.
//
// - Used by instrumentation.js: backs up on server start and daily while running.
// - Run manually: `npm run backup`
//
// Backups are consistent snapshots made with SQLite's VACUUM INTO, written to
// ./backups (gitignored). The newest KEEP backups are kept.

import { mkdirSync, readdirSync, statSync, unlinkSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const BACKUP_DIR = path.join(process.cwd(), 'backups')
const KEEP = 30
const PREFIX = 'gift-tracker-'
const DAY_MS = 24 * 60 * 60 * 1000

const listBackups = () => {
  try {
    return readdirSync(BACKUP_DIR)
      .filter((f) => f.startsWith(PREFIX) && f.endsWith('.db'))
      .map((f) => ({
        file: path.join(BACKUP_DIR, f),
        mtime: statSync(path.join(BACKUP_DIR, f)).mtimeMs,
      }))
      .sort((a, b) => b.mtime - a.mtime)
  } catch {
    return []
  }
}

const timestamp = () => {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
}

export async function backupDatabase(prisma) {
  mkdirSync(BACKUP_DIR, { recursive: true })
  const file = path.join(BACKUP_DIR, `${PREFIX}${timestamp()}.db`)
  // VACUUM INTO takes a string literal; escape single quotes in the path
  await prisma.$executeRawUnsafe(`VACUUM INTO '${file.replace(/'/g, "''")}'`)

  for (const old of listBackups().slice(KEEP)) unlinkSync(old.file)
  return file
}

// Back up only if the newest backup is older than a day (or none exists)
export async function backupIfDue(prisma) {
  const newest = listBackups()[0]
  if (newest && Date.now() - newest.mtime < DAY_MS) return null
  return backupDatabase(prisma)
}

// Run directly: `node --env-file=.env scripts/backup-db.mjs`
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { PrismaClient } = await import('@prisma/client')
  const prisma = new PrismaClient()
  try {
    const file = await backupDatabase(prisma)
    console.log(`Backed up to ${path.relative(process.cwd(), file)}`)
  } catch (error) {
    console.error('Backup failed:', error.message)
    process.exitCode = 1
  } finally {
    await prisma.$disconnect()
  }
}
