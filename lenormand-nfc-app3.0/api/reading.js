const { resolveCard } = require('../cards');

function normalizeValidatedCards(rawCards) {
  if (!Array.isArray(rawCards) || rawCards.length !== 3) {
    return { valid: false, error: '請提供完整的三張已感應雷諾曼牌' };
  }

  const seen = new Set();
  const normalized = [];

  for (let i = 0; i < rawCards.length; i++) {
    const item = rawCards[i] || {};
    const lookupKey = item.nfcCode || item.id || item.number || '';
    const card = resolveCard(lookupKey);

    if (!card) {
      return { valid: false, error: `第 ${i + 1} 張牌無法辨識，請重新感應有效的雷諾曼實體卡（LEN-01～LEN-36）` };
    }
    if (seen.has(card.id)) {
      return { valid: false, error: `偵測到重複卡牌（${card.number} ${card.name}），請重新感應三張不同的牌` };
    }
    seen.add(card.id);
    normalized.push(card);
  }

  return { valid: true, cards: normalized };
}

function buildPrompt(question, cards) {
  const cardLine = cards
    .map((c, idx) => `第 ${idx + 1} 張（由左至右）：${c.number} ${c.name}（${c.english}）`)
    .join('\n');

  return [
    '你是一位語氣自然溫和、細膩誠懇的雷諾曼占卜師。請嚴格遵守以下規則為使用者撰寫解讀：',
    '1. 全文使用繁體中文，字數控制在約 150 至 250 字之間。',
    '2. 結構必須依序包含：',
    '   - 先用一句話直接回應使用者的原問題；',
    '   - 再把這三張雷諾曼牌由左至右串聯起來，解釋它們如何共同回應這個問題；',
    '   - 最後提供一個具體、貼近生活的反思問題。',
    '3. 只使用以下收到的這三張牌，絕對不能自行抽牌、補充其他牌名，或套用「過去／現在／未來」牌位。',
    '4. 不要把推測寫成必然發生的預言，請保留溫和與開放的餘韻。',
    '',
    `使用者的原問題：${question}`,
    '',
    '依實體感應順序排列的三張牌（由左至右）：',
    cardLine,
  ].join('\n');
}

async function generateLenormandReading(question, cards) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error('伺服器尚未設定 GEMINI_API_KEY 環境變數');
    err.statusCode = 500;
    throw err;
  }

  const prompt = buildPrompt(question, cards);
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.75,
        maxOutputTokens: 1024,
      },
    }),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    const msg = (data && data.error && data.error.message) || 'AI 服務暫時無法回應';
    const err = new Error(msg);
    err.statusCode = 502;
    throw err;
  }

  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text || '')
    .join('')
    .trim();

  if (!text) {
    const err = new Error('AI 未回傳解讀內容');
    err.statusCode = 502;
    throw err;
  }

  return text;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: '僅支援 POST 請求' });
    return;
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const question = String(body.question || '').trim();
    if (!question) {
      res.status(400).json({ error: '請先輸入你想占卜的問題' });
      return;
    }

    const check = normalizeValidatedCards(body.cards);
    if (!check.valid) {
      res.status(400).json({ error: check.error });
      return;
    }

    const reading = await generateLenormandReading(question, check.cards);
    res.status(200).json({ reading });
  } catch (err) {
    const status = err.statusCode || 500;
    res.status(status).json({ error: err.message || '產生解讀時發生錯誤' });
  }
};
