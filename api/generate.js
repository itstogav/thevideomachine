// Vercel Serverless Function — /api/generate
// The browser calls THIS, never Anthropic directly.
// Your API key stays server-side as an environment variable (ANTHROPIC_API_KEY).

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server is missing ANTHROPIC_API_KEY. Set it in Vercel project settings.' });
  }

  const { url, description } = req.body || {};
  if (!url && !description) {
    return res.status(400).json({ error: 'Provide a product URL or description.' });
  }

  function extractJSON(raw) {
    if (!raw) throw new Error('empty model response');
    let t = String(raw).trim();
    t = t.replace(/```json\s*/gi, '').replace(/```\s*/g, '');
    const start = t.indexOf('[');
    const end = t.lastIndexOf(']');
    if (start === -1 || end === -1 || end < start) throw new Error('no JSON array in model response');
    let slice = t.slice(start, end + 1);
    try { return JSON.parse(slice); }
    catch (e) {
      slice = slice.replace(/,\s*([\]}])/g, '$1');
      return JSON.parse(slice);
    }
  }

  async function callClaude(prompt, maxTokens) {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: maxTokens,
        messages: [{ role: 'user', content: prompt }]
      })
    });
    const data = await r.json();
    if (data.error) throw new Error(data.error.message || 'Anthropic API error');
    const block = (data.content || []).find(b => b.type === 'text');
    if (!block) throw new Error('no text block in model response');
    return block.text;
  }

  const STANDARD = `The Video Ad Standard. 12-stage sequence:
01 Hook (0-3s): stop the scroll, curiosity/tension/stakes, never a soft filter line
02 Intro (3-6s): name the product clearly
03 Benefit (6-12s): the single biggest reason it matters, show don't tell
04 Pain Point (12-16s): the cost of not solving this
05 Testimonial (16-22s): real person, real words, proof of benefit
06 2nd Benefit (22-27s): second angle for a different buyer motivation
07 2nd Pain Point (27-31s): reinforce urgency from a new direction
08 2nd Testimonial (31-37s): second proof, different person/angle
09 3rd Benefit (37-42s): final differentiator, often practical
10 How-To (42-48s): show it working in three quick beats
11 3rd Testimonial (48-53s): strongest proof last, why this over the alternative
12 Outro + CTA (53-60s): one clear instruction, CTA shot with website name and logo, unmistakable
Production rules: win the first second; captions carry the ad (bold, high contrast, watched on mute); respect the safe zone (center-upper, nothing in lower third); light it properly; one CTA only. Never use em dashes in any copy.`;

  try {
    const raw = await callClaude(
      `${STANDARD}\n\nProduct URL: ${url || 'not provided'}\nProduct description: ${description || 'not provided'}\n\n` +
      `Create exactly 3 distinct video ad angles for this product. Each angle is a complete shootable brief built on The Video Ad Standard above.\n\n` +
      `Return ONLY a raw JSON array of exactly 3 objects. No markdown fences, no commentary. Start with [ and end with ].\n\n` +
      `Each object must have exactly these keys:\n` +
      `"title" (the angle name), "tag" (short category like "Lifestyle / Time-Saving"), "premise" (2 sentences on the strategic angle), ` +
      `"hooks" (array of exactly 3 strings, ranked strongest first), ` +
      `"stages" (array of exactly 12 objects in Video Ad Standard order, each with "onscreen" the on-screen caption text, "said" what is spoken or voiced over, "shot" the exact shot to film), ` +
      `"testimonial" (array of 4 strings of testimonial direction including a scripting prompt), ` +
      `"music" (array of 4 strings of music and pacing guidance mapped to the sequence), ` +
      `"rules" (array of exactly 5 objects each with "rule" and "applied" applying that production rule to THIS specific product).\n\n` +
      `Never use em dashes anywhere in any field. Use periods, commas or colons instead. Write captions to be readable at a glance on mute.`,
      8000
    );
    const angles = extractJSON(raw);
    return res.status(200).json({ angles });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Generation failed' });
  }
}
