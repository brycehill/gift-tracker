// Runs once when the Next.js server starts. Sets up automatic database
// backups: one on startup if the last is over a day old, then a daily check.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  if (process.env.NEXT_PHASE === 'phase-production-build') return

  const { default: prisma } = await import('./lib/prisma')
  const { backupIfDue } = await import('./scripts/backup-db.mjs')

  const run = async () => {
    try {
      const file = await backupIfDue(prisma)
      if (file) console.log(`[backup] Saved ${file}`)
    } catch (error) {
      console.error('[backup] Failed:', error.message)
    }
  }

  await run()
  const HOUR = 60 * 60 * 1000
  setInterval(run, HOUR).unref()
}
