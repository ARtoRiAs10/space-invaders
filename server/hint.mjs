// Optional AI tip: OpenRouter free models (server-side key), with a
// deterministic rule-based fallback so the feature works with no key.
const TIMEOUT_MS = 30_000

export function validateGameState(body) {
  if (typeof body !== 'object' || body === null || Array.isArray(body))
    throw new Error('Expected a JSON object with game state.')
  const num = (v, dflt) => (Number.isFinite(v) ? v : dflt)
  const score = Math.max(0, Math.floor(num(body.score, 0)))
  const lives = Math.min(5, Math.max(0, Math.floor(num(body.lives, 3))))
  const wave = Math.min(99, Math.max(1, Math.floor(num(body.wave, 1))))
  const invaders = Math.min(500, Math.max(0, Math.floor(num(body.invadersRemaining, 0))))
  return { score, lives, wave, invadersRemaining: invaders }
}

/** Rule-based tips (no AI involved) - also the offline fallback. */
export function ruleBasedTip(state) {
  if (state.lives <= 1)
    return 'One life left: stay near the centre, take short bursts, and prioritise the lowest invader.'
  if (state.invadersRemaining === 0)
    return 'Wave cleared - get ready for the next formation and keep your shots centred.'
  if (state.invadersRemaining > 40)
    return 'Large formation: sweep steadily edge to edge and target the bottom row first.'
  if (state.wave >= 3)
    return 'Later waves descend faster: keep moving so you never sit under the whole formation.'
  return 'Keep strafing in short bursts and aim for the lowest invaders first.'
}

function cleanTip(text) {
  const clean = String(text || '')
    .replace(/[*_`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 240)
  return clean || ruleBasedTip({ lives: 3, invadersRemaining: 1, wave: 1, score: 0 })
}

async function defaultComplete(state, fetchImpl = fetch) {
  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) return null // caller falls back to rules
  const models = [
    process.env.OPENROUTER_MODEL || 'openrouter/free',
    ...(process.env.OPENROUTER_FALLBACKS
      ? process.env.OPENROUTER_FALLBACKS.split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : []),
  ]
  for (const model of [...new Set(models)]) {
    try {
      const res = await fetchImpl('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'X-Title': 'space-invaders',
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: 'system',
              content:
                'You give a Space Invaders player ONE short tactical tip (max 2 sentences). Plain text only.',
            },
            {
              role: 'user',
              content: `Game state: score=${state.score}, lives=${state.lives}, wave=${state.wave}, invadersRemaining=${state.invadersRemaining}. Give one tip.`,
            },
          ],
          temperature: 0.4,
          max_tokens: 80,
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      if (!res.ok) continue
      const data = await res.json()
      const text = data?.choices?.[0]?.message?.content
      if (text) return text
    } catch {
      /* try next model / fall back to rules */
    }
  }
  return null
}

export async function handleHint(body, complete = defaultComplete) {
  let state
  try {
    state = validateGameState(body)
  } catch (e) {
    return { status: 400, json: { error: e.message } }
  }
  try {
    const text = await complete(state)
    if (text) return { status: 200, json: { tip: cleanTip(text), source: 'ai' } }
  } catch {
    /* fall through to rules */
  }
  return { status: 200, json: { tip: ruleBasedTip(state), source: 'rules' } }
}
