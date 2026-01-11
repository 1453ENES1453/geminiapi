# 🎓 İngilizce Öğrenme Platformu (Vercel Edition)

Bu proje iki özellik sunar:
1. **Sözlük Arama** - DictionaryAPI (ücretsiz, key yok, frontend'ten direkt)
2. **AI Çeviri** - Gemini API (Vercel Serverless Function üzerinden)

---

## 🏗️ Proje Yapısı

```
english-learning/
├── index.html          # Frontend (HTML + Vanilla JS)
├── api/
│   └── translate.js    # Vercel Serverless Function (Gemini API)
├── vercel.json         # Vercel konfigürasyonu
├── package.json        # Proje bilgileri
└── README.md           # Bu dosya
```

---

## 🔒 Güvenlik: API Key Neden Görünmez?

### ❌ ESKİ YÖNTEM (Tehlikeli!)
```javascript
// Frontend'de API key - HERKES GÖREBİLİR!
const API_KEY = 'AIzaSy...';
fetch(`https://gemini.api.com?key=${API_KEY}`)
```
- Tarayıcıda F12 → Network → API key görünür
- Kötü niyetli biri çalabilir ve faturalandırılırsın!

### ✅ YENİ YÖNTEM (Güvenli!)
```
┌──────────────┐      ┌─────────────────────┐      ┌────────────┐
│   FRONTEND   │ ──── │  VERCEL FUNCTION    │ ──── │  GEMINI    │
│  (Tarayıcı)  │      │  (Sunucu tarafı)    │      │    API     │
│              │      │                     │      │            │
│  API key YOK │      │  API key BURADA ✅   │      │            │
└──────────────┘      └─────────────────────┘      └────────────┘
```

**Neden güvenli?**
- API key sadece Vercel sunucusunda (serverless function içinde)
- `process.env.GEMINI_API_KEY` ile environment variable'dan okunuyor
- Frontend sadece `/api/translate` endpoint'ine istek atıyor
- Kullanıcı Network tab'ında bile API key'i göremez!

---

## 🚀 Vercel'e Deploy Etme (5 Dakika)

### Adım 1: GitHub'a Yükle

```bash
# Proje klasöründe
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/KULLANICI_ADIN/english-learning.git
git push -u origin main
```

### Adım 2: Vercel'e Bağlan

1. [vercel.com](https://vercel.com) → "Sign Up" (GitHub ile giriş yap)
2. "Add New Project" tıkla
3. GitHub repository'ni seç (`english-learning`)
4. **Framework Preset:** `Other` seç
5. **Root Directory:** `.` (boş bırak)

### Adım 3: Environment Variable Ekle (ÖNEMLİ!)

Deploy ekranında veya sonra Settings'ten:

1. **"Environment Variables"** bölümüne git
2. Ekle:
   ```
   Name:  GEMINI_API_KEY
   Value: AIzaSyAxNWKF7Mnz4FQCbhhn59o_4jL2Vuh78ms
   ```
3. **"Deploy"** tıkla

### Adım 4: Tamamlandı! 🎉

Vercel sana şöyle bir URL verecek:
```
https://english-learning-xxx.vercel.app
```

Bu URL **herkese açık** ve internetten erişilebilir!

---

## 🧪 Yerel Geliştirme (Localhost)

```bash
# 1. Vercel CLI'yi kur
npm install -g vercel

# 2. Projeyi bağla
vercel link

# 3. Environment variable'ları çek
vercel env pull .env.local

# 4. Geliştirme sunucusunu başlat
vercel dev
```

Tarayıcıda `http://localhost:3000` açılacak ve her şey çalışacak!

**Alternatif (CLI olmadan):**
Projeyi GitHub'a push et, Vercel otomatik deploy edecek.

---

## 📊 Express vs Vercel Karşılaştırması

| Özellik | Express (Eski) | Vercel (Yeni) |
|---------|----------------|---------------|
| Dosya | `server.js` (50+ satır) | `api/translate.js` (40 satır) |
| Deploy | Manuel (Render, Railway) | Otomatik (git push) |
| Ölçekleme | Manuel | Otomatik |
| Maliyet | Ücretsiz tier sınırlı | Cömert ücretsiz tier |
| Cold Start | Render'da 30-50sn | Vercel'de <1sn |
| URL | `https://app.onrender.com` | `https://app.vercel.app` |

---

## 🔄 Vercel Serverless vs Express Kod Farkı

### Express (server.js)
```javascript
const express = require('express');
const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/translate', async (req, res) => {
  // ... kod
  res.json({ translation });
});

app.listen(3000);
```

### Vercel Serverless (api/translate.js)
```javascript
export default async function handler(req, res) {
  // ... kod
  res.status(200).json({ translation });
}
```

**Fark:** Vercel'de `app.listen()` yok! Her fonksiyon bağımsız çalışır.

---

## 📁 Dosya Açıklamaları

### `api/translate.js`
- Vercel otomatik olarak `/api/translate` endpoint'i oluşturur
- `process.env.GEMINI_API_KEY` ile API key alır
- POST isteği alır, Gemini'ye iletir, cevabı döner

### `vercel.json`
- Routing kuralları
- Static dosyalar (index.html) için ayarlar
- API routes için build ayarları

### `index.html`
- Frontend (HTML + Tailwind + Vanilla JS)
- `/api/translate` endpoint'ine fetch atar
- Artık localhost bağımlılığı YOK!

---

## ⚠️ Önemli Notlar

### Environment Variable Güvenliği
- ✅ Vercel Dashboard'dan ekle
- ✅ `process.env.GEMINI_API_KEY` ile kullan
- ❌ Asla koda hardcode etme
- ❌ Asla `.env` dosyasını GitHub'a pushla

### Vercel Free Tier Limitleri
- 100GB bandwidth/ay
- 100.000 serverless function çağrısı/ay
- Kişisel kullanım için fazlasıyla yeterli!

---

## 🎯 Akış Özeti

```
┌─────────────────────────────────────────────────────────────┐
│  1. KULLANICI                                               │
│     "Hello" yazar, "Çevir" tıklar                           │
└────────────────────────────┬────────────────────────────────┘
                             ▼
┌─────────────────────────────────────────────────────────────┐
│  2. FRONTEND (index.html)                                   │
│     fetch('/api/translate', { text: "Hello" })              │
│     ⚠️ API key burada YOK!                                  │
└────────────────────────────┬────────────────────────────────┘
                             ▼
┌─────────────────────────────────────────────────────────────┐
│  3. VERCEL SERVERLESS (api/translate.js)                    │
│     const key = process.env.GEMINI_API_KEY  ← Güvenli!      │
│     fetch(GEMINI_URL + key)                                 │
└────────────────────────────┬────────────────────────────────┘
                             ▼
┌─────────────────────────────────────────────────────────────┐
│  4. GEMINI API                                              │
│     "Merhaba, Selam" cevabını döner                         │
└────────────────────────────┬────────────────────────────────┘
                             ▼
┌─────────────────────────────────────────────────────────────┐
│  5. KULLANICI                                               │
│     Ekranda "Merhaba, Selam" görür ✅                        │
└─────────────────────────────────────────────────────────────┘
```

---

## 🆘 Sorun Giderme

### "Function not found" hatası
- `api/translate.js` dosyasının doğru yerde olduğundan emin ol
- Vercel'i yeniden deploy et

### "GEMINI_API_KEY not defined" hatası
- Vercel Dashboard → Settings → Environment Variables
- Key'in doğru eklendiğinden emin ol
- Yeniden deploy et

### CORS hatası
- `api/translate.js`'de CORS header'ları zaten var
- Farklı bir domain'den çağırıyorsan kontrol et

---

## 🎉 Sonuç

Express backend'i **kaldırdık**, Vercel Serverless Function'a **taşıdık**.

Artık:
- ✅ `localhost` bağımlılığı yok
- ✅ API key güvende (environment variable)
- ✅ Herkes siteyi kullanabilir
- ✅ Otomatik ölçekleme
- ✅ Ücretsiz hosting

**Tek komutla deploy:**
```bash
git push origin main
```

Vercel otomatik olarak yeni versiyonu yayınlar! 🚀
