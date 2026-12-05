const MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-3.5-flash',
];

export async function askGemini(prompt, { maxOutputTokens = 300, timeoutMs = 45000 } = {}) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('Не знайдено VITE_GEMINI_API_KEY у файлі .env');
  }

  let lastError = null;

  for (const model of MODELS) {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      controller.abort('Час очікування відповіді від AI вичерпано (45 сек)');
    }, timeoutMs);

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              thinkingConfig: { thinkingBudget: 0 },
              maxOutputTokens,
              temperature: 0.4,
            },
          }),
        }
      );

      const data = await response.json();
      clearTimeout(timer);

      if (!response.ok) {
        const msg = data.error?.message || `HTTP ${response.status}`;
        if (response.status === 503 || response.status === 429 || response.status === 404) {
          lastError = new Error(msg);
          continue;
        }
        throw new Error(msg);
      }

      const text = data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim();

      if (text) return text;
      lastError = new Error('Порожня відповідь від AI');
    } catch (err) {
      clearTimeout(timer);
      if (err.name === 'AbortError' || typeof err === 'string') {
        lastError = new Error('Сервер AI відповідав занадто довго. Спробуй ще раз.');
      } else {
        lastError = err;
      }
      continue;
    }
  }

  throw lastError || new Error('Усі моделі AI зараз перевантажені. Спробуй через хвилину.');
}