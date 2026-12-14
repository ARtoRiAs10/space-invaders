import { handleHint } from '../server/hint.mjs'
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' })
  const { status, json } = await handleHint(req.body ?? {})
  return res.status(status).json(json)
}
