import Anthropic from '@anthropic-ai/sdk'
import { getDb } from './_db.js'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { exceptionId } = req.body
  if (!exceptionId) return res.status(400).json({ error: 'exceptionId required' })

  const sql = getDb()

  try {
    const rows = await sql`SELECT * FROM exceptions WHERE id = ${exceptionId}`
    if (!rows.length) return res.status(404).json({ error: 'Exception not found' })
    const exc = rows[0]

    const prompt = `You are an expert Guidewire BillingCenter AI agent specialising in billing exception resolution for insurance carriers. Analyse the following billing exception and provide a structured resolution recommendation.

EXCEPTION DETAILS:
- ID: ${exc.id}
- Description: ${exc.description}
- Category: ${exc.category}
- Severity: ${exc.severity}
- Amount: $${Math.abs(exc.amount).toLocaleString()} ${exc.amount < 0 ? '(debit/loss)' : '(credit/overpayment)'}
- Age: ${exc.age_label}

Your response must be a valid JSON object with exactly these fields:
{
  "confidence": <integer 0-100, your confidence that this can be auto-resolved without human intervention>,
  "canAutoResolve": <boolean, true if confidence >= 80 and no manual underwriter/legal input needed>,
  "resolution": "<concise 1-2 sentence action step — what BillingCenter operator should do>",
  "reasoning": "<2-3 sentence explanation of root cause and why this resolution is correct>",
  "riskFlags": ["<any compliance, revenue, or regulatory risk flags, or empty array>"],
  "escalateTo": "<null or one of: 'Finance Manager', 'Underwriter', 'Broker Relations', 'Legal'>",
  "bcActions": ["<list of specific BillingCenter menu paths or actions to execute, e.g. 'BillingCenter > Account > Payments > Reverse Payment'>"]
}

Respond with ONLY the JSON object, no preamble or markdown.`

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 600,
      messages: [{ role: 'user', content: prompt }]
    })

    let aiData
    try {
      aiData = JSON.parse(message.content[0].text)
    } catch {
      return res.status(500).json({ error: 'AI returned invalid JSON', raw: message.content[0].text })
    }

    // Persist AI analysis back to DB
    await sql`
      UPDATE exceptions SET
        confidence = ${aiData.confidence},
        ai_resolution = ${aiData.resolution},
        ai_reasoning = ${aiData.reasoning},
        updated_at = NOW()
      WHERE id = ${exceptionId}
    `

    await sql`
      INSERT INTO agent_log (exception_id, log_type, message, detail)
      VALUES (
        ${exceptionId},
        'analyse',
        ${'AI analysed ' + exceptionId + ' — confidence ' + aiData.confidence + '%'},
        ${aiData.reasoning?.substring(0, 200)}
      )
    `

    return res.status(200).json({ ...aiData, exceptionId })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: err.message })
  }
}
