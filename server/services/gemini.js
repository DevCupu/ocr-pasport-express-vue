const AI_PROMPT = `Extract all text visible in this passport image. Output raw text only, line by line.
For the MRZ zone (two lines at the bottom containing < characters), reproduce every character exactly including all < symbols.
No labels, no explanations, no markdown. Raw extracted text only.`;

async function recognizeWithGemini(buffer, geminiKey, openrouterKey = null, prompt = null, model = null, temperature = null) {
  const b64 = buffer.toString('base64');
  const selectedPrompt = prompt || AI_PROMPT;
  const selectedModel = model || 'gemini-1.5-flash';
  const selectedTemp = temperature !== null ? parseFloat(temperature) : 0.1;

  try {
    return await _callGemini(b64, geminiKey, selectedPrompt, selectedModel, selectedTemp);
  } catch (err) {
    if ((err.status === 429 || err.status === 503) && openrouterKey) {
      console.log('[FALLBACK] Gemini rate limited, switching to OpenRouter...');
      return await _callOpenRouter(b64, openrouterKey, selectedPrompt, 'google/gemini-flash-1.5', selectedTemp);
    }
    throw err;
  }
}

async function _callGemini(b64, key, prompt, model, temperature) {
  const resp = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: 'image/jpeg', data: b64 } }] }],
        generationConfig: { temperature: temperature }
      })
    }
  );
  if (!resp.ok) { const e = new Error(`Gemini ${resp.status}`); e.status = resp.status; throw e; }
  const j = await resp.json();
  return j.candidates[0].content.parts[0].text;
}

async function _callOpenRouter(b64, key, prompt, model, temperature) {
  const resp = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
    body: JSON.stringify({
      model: model,
      temperature: temperature,
      messages: [{ role: 'user', content: [{ type: 'text', text: prompt }, { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${b64}` } }] }]
    })
  });
  if (!resp.ok) { const e = new Error(`OpenRouter ${resp.status}`); e.status = resp.status; throw e; }
  const j = await resp.json();
  return j.choices[0].message.content;
}

module.exports = { recognizeWithGemini };
