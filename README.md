# 🧠 RAG Document Assistant

<div align="center">

**Özel belgeler üzerinde doğal dil ile akıllı sorgulama sistemi**


</div>

---

## 📌 Proje Özeti

**RAG Document Assistant**, kullanıcıların kendi PDF belgelerini sisteme yükleyerek bu belgeler üzerinde doğal dil ile soru sorabilmesini sağlayan bir yapay zeka uygulamasıdır.

Genel amaçlı dil modelleri yalnızca kendi eğitim verileri dahilinde yanıt üretebilmektedir. Bu proje, **Retrieval-Augmented Generation (RAG)** mimarisini kullanarak bu kısıtlamayı ortadan kaldırmakta; sisteme yüklenen özel belgeleri vektör temelli bir veritabanında indeksleyerek kullanıcı sorgularına belgeye dayalı, doğru ve kaynaklı yanıtlar üretmektedir.

Tüm bileşenler yerel ortamda çalışmakta olup harici bir API veya bulut servisi kullanılmamaktadır. Bu sayede veri gizliliği tam anlamıyla korunmakta ve herhangi bir kullanım ücreti oluşmamaktadır.

---

## 💡 Problem & Çözüm

<table>
<tr>
<td width="50%">

### ❌ Mevcut Durum
```
Kullanıcı: "Raporumdaki sonuçlar neler?"

🤖 Genel LLM:
"Üzgünüm, belgenize
 erişimim bulunmuyor..."
```
Genel modeller özel belgeleri bilmez.

</td>
<td width="50%">

### ✅ RAG Document Assistant
```
Kullanıcı: "Raporumdaki sonuçlar neler?"

🧠 RAG Assistant:
"14. sayfaya göre sonuçlar
 şu şekilde sıralanmaktadır..."
```
Yüklenen belgelerden kaynaklı yanıt üretir.

</td>
</tr>
</table>

---

## 🔄 Sistem Mimarisi

### 📥 Faz 1 — Belge İndeksleme (ingest.py)

```
┌──────────┐   ✂️ Chunking    ┌──────────┐   🔢 Embedding        ┌──────────┐
│          │  (500 karakter)  │          │  (nomic-embed-text)   │          │
│ 📄 PDF  │ ──────────────► │ N Parça  │ ───────────────────► │ ChromaDB │
│          │                  │          │  [0.23, -0.87, ...]  │ 💾 Kayıt │
└──────────┘                  └──────────┘                       └──────────┘
```

### 🔍 Faz 2 — Sorgulama (query.py)

```
┌──────────┐   🔢 Embedding  ┌──────────┐   📐 Benzerlik Ara    ┌──────────┐
│          │                  │          │   (En yakın k=3)      │          │
│ 💬 Soru │ ──────────────► │[0.85...] │ ───────────────────► │ ChromaDB │
│          │                  │          │                       │ 🔎 Getir │
└──────────┘                  └──────────┘                       └────┬─────┘
                                                                      │
                                                                3 ilgili parça
                                                                      │
                                                                      ▼
                                                             ┌────────────────┐
                                                             │  🦙 Llama 3.2  │
                                                             │  Yanıt üretir  │
                                                             └───────┬────────┘
                                                                     │
                                                                     ▼
                                                               ✅ Yanıt
```

### 🏗️ Katmanlı Yapı

```
┌──────────────────────────────────────────┐
│             🖥️  FRONTEND                  │
│         React + Vite  (port 5173)         │
└──────────────────┬───────────────────────┘
                   │ HTTP / fetch
┌──────────────────▼───────────────────────┐
│             ⚡ BACKEND                    │
│        FastAPI + Python  (port 8000)      │
│      POST /upload      POST /ask          │
└──────────┬───────────────────┬───────────┘
           │                   │
  ┌────────▼───────┐   ┌───────▼────────┐
  │  📄 ingest.py  │   │  🔍 query.py   │
  │ PDF → Chunk    │   │ Soru → Vektör  │
  │ Chunk → Embed  │   │ Vektör → Ara   │
  │ Embed → Kaydet │   │ Parça → Llama  │
  └────────┬───────┘   └───────┬────────┘
           │                   │
  ┌────────▼───────────────────▼────────┐
  │            🔗 LangChain              │
  │   Tüm bileşenleri birbirine bağlar  │
  └────────┬───────────────────┬────────┘
           │                   │
  ┌────────▼───────┐   ┌───────▼────────┐
  │  🦙 Ollama     │   │  🗄️ ChromaDB   │
  │  llama3.2      │   │  Vector Store  │
  │  nomic-embed   │   │  Yerel dosya   │
  └────────────────┘   └────────────────┘
```

---

## 🛠️ Teknoloji Stack

| Katman | Teknoloji | Açıklama |
|--------|-----------|----------|
| **LLM** | Ollama + Llama 3.2 | Yanıt üretimi, yerel çalışır |
| **Embedding** | nomic-embed-text | Metni 384 boyutlu vektöre çevirir |
| **Vector DB** | ChromaDB | Vektör depolama ve semantik arama |
| **Orkestrasyon** | LangChain | Tüm bileşenleri birbirine bağlar |
| **Backend** | FastAPI + Python | REST API katmanı |
| **Frontend** | React + Vite | Kullanıcı arayüzü |

---

## 🆚 Ücretsiz vs Ücretli Karşılaştırması

| Bileşen | 💰 Ücretli Alternatif | 🆓 Bu Projede |
|---------|----------------------|--------------|
| **LLM** | GPT-4 (API ücreti) | Llama 3.2 (ücretsiz) |
| **Embedding** | text-embedding-ada-002 | nomic-embed-text (ücretsiz) |
| **Vector DB** | Pinecone (~$70/ay) | ChromaDB (ücretsiz) |
| **Gizlilik** | Veri dışarıya gider | Veri yerel kalır |
| **İnternet** | Zorunlu | Gerekmiyor |

---

## 🚀 Kurulum

### Gereksinimler
- Python 3.11+
- Node.js 18+
- [Ollama](https://ollama.com)
- 8 GB+ RAM


## 📁 Proje Yapısı

```
RAG-Document-Assistant/
│
├── 🐍 main.py          → FastAPI sunucusu (POST /upload, POST /ask)
├── 📥 ingest.py        → PDF okuma, chunking, vektör indeksleme
├── 🔍 query.py         → Semantik arama ve yanıt üretimi
│
├── 📂 uploads/         → Yüklenen PDF dosyaları
├── 📂 chroma_db/       → ChromaDB vektör veritabanı (otomatik oluşur)
│
└── ⚛️  rag-frontend/
    └── src/
        └── App.jsx     → React kullanıcı arayüzü
```

---

## 🧠 Temel Kavramlar

<table>
<tr>
<td>

**🔢 Embedding**
Metin verilerini yüksek boyutlu sayısal vektörlere dönüştürme işlemi. Anlamsal açıdan benzer içerikler birbirine yakın vektörler üretir.

</td>
<td>

**✂️ Chunking**
Büyük belgelerin model token limitlerini aşmamak amacıyla 500 karakterlik örtüşen parçalara bölünmesi işlemi.

</td>
</tr>
<tr>
<td>

**📐 Vektör Benzerliği**
İki vektör arasındaki matematiksel mesafe hesabı. Düşük mesafe, yüksek anlamsal benzerlik anlamına gelir.

</td>
<td>

**🔗 LangChain**
PDF okuyucu, embedding modeli, vektör veritabanı ve LLM bileşenlerini tek bir iş akışında birleştiren orkestrasyon framework'ü.

</td>
</tr>
</table>

---

## 📚 Kazanımlar

Bu proje kapsamında aşağıdaki konularda pratik deneyim edinilmiştir:

- ✅ RAG mimarisi ve vektör veritabanı tasarımı
- ✅ Semantik arama ve embedding kavramları
- ✅ LangChain ile LLM orkestrasyon
- ✅ FastAPI ile RESTful API geliştirme
- ✅ React + FastAPI full-stack entegrasyonu
- ✅ Yerel LLM kullanımı (Ollama)

---

## 🗺️ Gelecek Geliştirmeler

- [ ] 📄 Yanıt kaynak gösterimi (sayfa numarası)
- [ ] 📚 Çoklu PDF yönetim paneli
- [ ] 💬 Konuşma geçmişi desteği
- [ ] 🐳 Docker ile konteynerleştirme
- [ ] 🌐 Cloud deployment

---

<div align="center">

**⭐ Faydalı bulduysanız yıldız vermeyi unutmayın!**

</div>