const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ✅ API Key artık environment variable'dan alınıyor (güvenli!)
// Localhost'ta: GEMINI_API_KEY=xxx node server.js
// Render'da: Dashboard > Environment Variables
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.error('❌ HATA: GEMINI_API_KEY environment variable tanımlı değil!');
  console.error('   Localhost için: GEMINI_API_KEY=your_key node server.js');
  console.error('   Render için: Dashboard > Environment > Add Variable');
  process.exit(1);
}

const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`;

// Ana sayfa - Backend'in çalıştığını kontrol etmek için
app.get('/', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'İngilizce Öğrenme Backend\'i çalışıyor!',
    endpoints: {
      translate: 'POST /api/translate',
      health: 'GET /health'
    }
  });
});

// Health check endpoint (Render için gerekli)
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Çeviri endpoint'i
app.post('/api/translate', async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text || text.trim() === '') {
      return res.status(400).json({ error: 'Lütfen bir kelime veya cümle girin' });
    }

    console.log(`📝 Çeviri isteği: "${text}"`);

    const prompt = `Girilen İngilizce kelimenin veya cümlenin Türkçe karşılığını kısa, anlaşılır ve maddeler halinde ver: "${text}"`;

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

    const translation = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Çeviri bulunamadı';
    
    console.log(`✅ Çeviri başarılı: "${text}" → "${translation.substring(0, 50)}..."`);
    
    res.json({ translation });
  } catch (error) {
    console.error('❌ Backend hatası:', error.message);
    res.status(500).json({ error: 'Çeviri sırasında bir hata oluştu: ' + error.message });
  }
});

// Port: Render otomatik olarak PORT environment variable'ı sağlar
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('═══════════════════════════════════════════════════');
  console.log(`✅ Backend http://localhost:${PORT} adresinde çalışıyor`);
  console.log(`📡 Gemini API entegrasyonu aktif`);
  console.log(`🔒 API Key: ${GEMINI_API_KEY.substring(0, 10)}...`);
  console.log('═══════════════════════════════════════════════════');
});
