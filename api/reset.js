import { getDb } from './_db.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const sql = getDb()
  try {
    await sql`UPDATE exceptions SET status = 'pending', confidence = NULL, ai_resolution = NULL, ai_reasoning = NULL, resolved_at = NULL, updated_at = NOW()`
    await sql`TRUNCATE TABLE agent_log`
    await sql`INSERT INTO agent_log (log_type, message, detail) VALUES ('detect', 'Worklist reset — all exceptions restored to pending', 'Demo reset performed')`
    return res.status(200).json({ success: true })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
