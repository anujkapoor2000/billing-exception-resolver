import { getDb, initDb } from './_db.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  try {
    await initDb()
    const sql = getDb()

    const [exceptions, logs, stats] = await Promise.all([
      sql`SELECT * FROM exceptions ORDER BY 
        CASE severity WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END,
        created_at DESC`,
      sql`SELECT * FROM agent_log ORDER BY created_at DESC LIMIT 50`,
      sql`SELECT
        COUNT(*) FILTER (WHERE status = 'pending') as pending,
        COUNT(*) FILTER (WHERE status = 'resolved') as resolved,
        COUNT(*) FILTER (WHERE status = 'escalated') as escalated,
        COALESCE(SUM(ABS(amount)) FILTER (WHERE amount < 0 AND status = 'pending'), 0) as risk_amount,
        COALESCE(SUM(ABS(amount)) FILTER (WHERE amount < 0 AND status = 'resolved'), 0) as recovered_amount
      FROM exceptions`
    ])

    return res.status(200).json({ exceptions, logs, stats: stats[0] })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: err.message })
  }
}
