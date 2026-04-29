import { getDb } from './_db.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { exceptionId, escalateTo } = req.body
  if (!exceptionId) return res.status(400).json({ error: 'exceptionId required' })

  const sql = getDb()

  try {
    await sql`
      UPDATE exceptions SET
        status = 'escalated',
        updated_at = NOW()
      WHERE id = ${exceptionId}
    `

    await sql`
      INSERT INTO agent_log (exception_id, log_type, message, detail)
      VALUES (
        ${exceptionId},
        'escalate',
        ${'Escalated ' + exceptionId + (escalateTo ? ' → ' + escalateTo : '')},
        ${'Manual review required. Assigned to: ' + (escalateTo || 'Finance Manager')}
      )
    `

    return res.status(200).json({ success: true, exceptionId })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: err.message })
  }
}
