// ═══════════════════════════════════════════════════════════════════
// 🚀 VERCEL SERVERLESS FUNCTION - Gemini API Çeviri
// ═══════════════════════════════════════════════════════════════════
// Bu dosya Vercel'de otomatik olarak /api/translate endpoint'i olur
// API key process.env'den alınır, frontend'e asla düşmez!
// ═══════════════════════════════════════════════════════════════════

export default async function handler(req, res) {
  // Sadece POST isteklerini kabul et
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  // CORS headers (farklı domainlerden erişim için)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // OPTIONS preflight request için
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const { text } = req.body;

    // Validasyon
    if (!text || text.trim() === '') {
      return res.status(400).json({ error: 'Lütfen bir kelime veya cümle girin' });
    }

    // ✅ API Key güvenli şekilde environment variable'dan alınıyor
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

    if (!GEMINI_API_KEY) {
      console.error('❌ GEMINI_API_KEY environment variable tanımlı değil!');
      return res.status(500).json({ error: 'Server configuration error' });
    }

    const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`;

    // Gemini'ye gönderilecek prompt
    const prompt = `Girilen İngilizce kelimenin veya cümlenin Türkçe karşılığını kısa, anlaşılır ve maddeler halinde ver: "${text}"`;

    console.log(`📝 Çeviri isteği: "${text}"`);

    // Gemini API'ye istek
    const response = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('❌ Gemini API hatası:', data);
      throw new Error(data.error?.message || 'Gemini API hatası');
    }

    // Çeviriyi ayıkla
    const translation = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Çeviri bulunamadı';

    console.log(`✅ Çeviri başarılı: "${text}" → "${translation.substring(0, 50)}..."`);

    // Frontend'e sadece çeviriyi gönder
    return res.status(200).json({ translation });

  } catch (error) {
    console.error('❌ Serverless function hatası:', error.message);
    return res.status(500).json({ error: 'Çeviri sırasında bir hata oluştu: ' + error.message });
  }
}
