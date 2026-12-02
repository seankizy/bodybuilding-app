// Server-side proxy to Anthropic so the API key never reaches the browser.
// Env: ANTHROPIC_API_KEY, APP_PASSCODE, optional ANTHROPIC_MODEL
// The model is chosen here, in one place, never by the browser. To move to a
// newer model later, set ANTHROPIC_MODEL in Vercel (no code change needed).
// claude-sonnet-4-5 was retired Nov 30, 2026; Anthropic's replacement is claude-sonnet-5-5.
const { checkPasscode } = require("./_auth");

const DEFAULT_MODEL = "claude-sonnet-5-5";
const MAX_TOKENS = 3000;

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: { message: "POST only" } });
  if (!checkPasscode(req, res)) return;
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(500).json({ error: { message: "ANTHROPIC_API_KEY is not set on the server." } });

  const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
  body.model = process.env.ANTHROPIC_MODEL || DEFAULT_MODEL;
  body.max_tokens = Math.min(Number(body.max_tokens) || 1000, MAX_TOKENS);
  // Sonnet 5.5 thinks by default, which eats max_tokens and adds latency.
  // between_tools = no up-front thinking; medium effort keeps food estimates quick.
  if (!body.thinking) body.thinking = { type: "between_tools" };
  body.output_config = { effort: "medium", ...(body.output_config || {}) };
  delete body.temperature; delete body.top_p; delete body.top_k;

  try {
    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify(body),
    });
    const data = await upstream.json();
    res.status(upstream.status).json(data);
  } catch (e) {
    res.status(502).json({ error: { message: "Could not reach Anthropic" } });
  }
};
