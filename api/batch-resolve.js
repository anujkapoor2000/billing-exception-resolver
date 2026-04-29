import Anthropic from '@anthropic-ai/sdk'
import { getDb } from './_db.js'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const sql = getDb()

  try {
    // Get all pending exceptions not yet AI-analysed
    const pending = await sql`SELECT * FROM exceptions WHERE status = 'pending' ORDER BY created_at DESC`

    if (!pending.length) {
      return res.status(200).json({ processed: 0, resolved: 0, escalated: 0, results: [] })
    }

    // Build batch prompt
    const exceptionsText = pending.map(e =>
      `ID: ${e.id} | Category: ${e.category} | Severity: ${e.severity} | Amount: $${Math.abs(e.amount).toLocaleString()}${e.amount < 0 ? ' debit' : ' credit'} | Age: ${e.age_label} | Desc: ${e.description}`
    ).join('\n')

    const prompt = `You are an expert Guidewire BillingCenter AI billing agent. Triage the following ${pending.length} billing exceptions and determine which can be auto-resolved vs escalated.

EXCEPTIONS:
${exceptionsText}

For EACH exception, respond with a JSON array. Each element must have:
{
  "id": "<exception id>",
  "confidence": <0-100>,
  "canAutoResolve": <boolean — true if confidence >= 80 and no complex underwriting/legal input needed>,
  "resolution": "<concise 1-2 sentence action>",
  "reasoning": "<brief root cause + why this resolution>",
  "escalateTo": <null or "Finance Manager" or "Underwriter" or "Broker Relations">
}

Respond ONLY with a valid JSON array, no markdown, no preamble.`

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }]
    })

    let results
    try {
      results = JSON.parse(message.content[0].text)
    } catch {
      return res.status(500).json({ error: 'AI returned invalid JSON', raw: message.content[0].text })
    }

    let resolved = 0
    let escalated = 0

    for (const r of results) {
      const newStatus = r.canAutoResolve ? 'resolved' : r.confidence < 60 ? 'escalated' : 'pending'

      await sql`
        UPDATE exceptions SET
          confidence = ${r.confidence},
          ai_resolution = ${r.resolution},
          ai_reasoning = ${r.reasoning},
          status = ${newStatus},
          resolved_at = ${newStatus === 'resolved' ? sql`NOW()` : null},
          updated_at = NOW()
        WHERE id = ${r.id}
      `

      await sql`
        INSERT INTO agent_log (exception_id, log_type, message, detail)
        VALUES (
          ${r.id},
          ${newStatus === 'resolved' ? 'resolve' : newStatus === 'escalated' ? 'escalate' : 'analyse'},
          ${newStatus === 'resolved'
            ? `Batch auto-resolved ${r.id} (${r.confidence}% confidence)`
            : newStatus === 'escalated'
            ? `Escalated ${r.id} — low confidence (${r.confidence}%)`
            : `Analysed ${r.id} — pending manual review (${r.confidence}% confidence)`},
          ${r.resolution}
        )
      `

      if (newStatus === 'resolved') resolved++
      if (newStatus === 'escalated') escalated++
    }

    await sql`
      INSERT INTO agent_log (log_type, message, detail)
      VALUES (
        'scan',
        ${'Batch AI triage complete — ' + resolved + ' resolved, ' + escalated + ' escalated'},
        ${'Processed ' + results.length + ' exceptions. Auto-resolution threshold: 80% confidence.'}
      )
    `

    return res.status(200).json({
      processed: results.length,
      resolved,
      escalated,
      results
    })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: err.message })
  }
}
