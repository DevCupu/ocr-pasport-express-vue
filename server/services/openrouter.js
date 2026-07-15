const AI_PROMPT = `Extract all text visible in this passport image. Output raw text only, line by line.
For the MRZ zone (two lines at the bottom containing < characters), reproduce every character exactly including all < symbols.
No labels, no explanations, no markdown. Raw extracted text only.`;

async function recognizeWithOpenRouter(buffer, key, prompt = null, model = null, temperature = null) {
  const b64 = buffer.toString('base64');
  const selectedPrompt = prompt || AI_PROMPT;
  const selectedModel = model || 'google/gemini-flash-1.5';
  const selectedTemp = temperature !== null ? parseFloat(temperature) : 0.1;

  const resp = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
    body: JSON.stringify({
      model: selectedModel,
      temperature: selectedTemp,
      messages: [{ role: 'user', content: [{ type: 'text', text: selectedPrompt }, { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${b64}` } }] }]
    })
  });
  if (!resp.ok) throw new Error(`OpenRouter ${resp.status}`);
  const j = await resp.json();
  return j.choices[0].message.content;
}

module.exports = { recognizeWithOpenRouter };
