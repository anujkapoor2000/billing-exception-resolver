import { getDb } from './_db.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { exceptionId, mode } = req.body // mode: 'auto' | 'manual'
  if (!exceptionId) return res.status(400).json({ error: 'exceptionId required' })

  const sql = getDb()

  try {
    const rows = await sql`SELECT * FROM exceptions WHERE id = ${exceptionId}`
    if (!rows.length) return res.status(404).json({ error: 'Exception not found' })
    const exc = rows[0]

    await sql`
      UPDATE exceptions SET
        status = 'resolved',
        resolved_at = NOW(),
        updated_at = NOW()
      WHERE id = ${exceptionId}
    `

    await sql`
      INSERT INTO agent_log (exception_id, log_type, message, detail)
      VALUES (
        ${exceptionId},
        'resolve',
        ${(mode === 'auto' ? 'Auto-resolved ' : 'Manually resolved ') + exceptionId},
        ${exc.ai_resolution || 'Resolution applied per agent recommendation'}
      )
    `

    return res.status(200).json({ success: true, exceptionId })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: err.message })
  }
}
