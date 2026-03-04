import { useState, useRef, useEffect } from "react";

const API = "http://127.0.0.1:8000";

export default function App() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Merhaba! PDF yükleyip belgeleriniz hakkında sorular sorabilirsiniz.",
      time: "00:00",
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const chatEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const now = () => new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });

  // PDF Yükleme
  const handleUpload = async (file) => {
    if (!file || file.type !== "application/pdf") {
      alert("Lütfen PDF dosyası seçin!");
      return;
    }
    setUploadStatus("uploading");
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`${API}/upload`, { method: "POST", body: formData });
      const data = await res.json();
      setUploadStatus("success");
      setMessages(prev => [...prev, {
        role: "assistant",
        content: `✅ "${data.filename}" yüklendi! ${data.chunks} parçaya bölündü. Artık soru sorabilirsiniz.`,
        time: now(),
      }]);
    } catch {
      setUploadStatus("error");
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "❌ PDF yüklenirken hata oluştu. Sunucu çalışıyor mu?",
        time: now(),
      }]);
    }
  };

  // Soru Sorma
  const handleSend = async () => {
    if (!input.trim()) return;
    const question = input;
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: question, time: now() }]);
    setIsTyping(true);

    try {
      const res = await fetch(`${API}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      setIsTyping(false);
      setMessages(prev => [...prev, { role: "assistant", content: data.answer, time: now() }]);
    } catch {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "❌ Sunucuya bağlanılamadı.",
        time: now(),
      }]);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e", fontFamily: "'DM Sans', sans-serif", color: "#e2e8f0", display: "flex", flexDirection: "column" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Space+Mono&display=swap" rel="stylesheet" />
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes bounce { 0%,80%,100% { transform:translateY(0); opacity:0.4; } 40% { transform:translateY(-6px); opacity:1; } }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #1e2d50; border-radius: 2px; }
      `}</style>

      {/* Header */}
      <header style={{ padding: "0 28px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #1e2d50", background: "#0f1729cc", backdropFilter: "blur(12px)", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg, #00d4ff, #7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🧠</div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700 }}>RAG Assistant</div>
            <div style={{ fontSize: 10, color: "#64748b", letterSpacing: 1, textTransform: "uppercase" }}>Document Intelligence</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981", animation: "pulse 2s infinite" }} />
          <span style={{ fontSize: 12, color: "#10b981", fontFamily: "Space Mono" }}>llama3.2 · online</span>
        </div>
      </header>

      <div style={{ display: "flex", flex: 1, gap: 20, padding: 24, maxWidth: 1200, margin: "0 auto", width: "100%" }}>

        {/* Sidebar */}
        <aside style={{ width: 260, flexShrink: 0 }}>
          <div style={{ background: "#0f1729", border: "1px solid #1e2d50", borderRadius: 14, padding: 16 }}>
            <div style={{ fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>PDF Yükle</div>

            {/* Drop Zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); handleUpload(e.dataTransfer.files[0]); }}
              onClick={() => fileInputRef.current.click()}
              style={{ border: `2px dashed ${dragOver ? "#00d4ff" : "#1e2d50"}`, borderRadius: 10, padding: "24px 12px", textAlign: "center", cursor: "pointer", background: dragOver ? "#00d4ff08" : "transparent", transition: "all 0.2s", marginBottom: 12 }}
            >
              <div style={{ fontSize: 28, marginBottom: 8 }}>📎</div>
              <div style={{ fontSize: 12, color: "#64748b" }}>PDF sürükle & bırak</div>
              <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>veya tıkla</div>
            </div>
            <input ref={fileInputRef} type="file" accept=".pdf" style={{ display: "none" }} onChange={(e) => handleUpload(e.target.files[0])} />

            {/* Upload Status */}
            {uploadStatus === "uploading" && <div style={{ fontSize: 12, color: "#f59e0b", textAlign: "center", padding: 8 }}>⏳ Yükleniyor...</div>}
            {uploadStatus === "success" && <div style={{ fontSize: 12, color: "#10b981", textAlign: "center", padding: 8 }}>✅ Yüklendi!</div>}
            {uploadStatus === "error" && <div style={{ fontSize: 12, color: "#ef4444", textAlign: "center", padding: 8 }}>❌ Hata!</div>}
          </div>
        </aside>

        {/* Chat */}
        <main style={{ flex: 1, display: "flex", flexDirection: "column", background: "#0f1729", border: "1px solid #1e2d50", borderRadius: 14, overflow: "hidden" }}>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: msg.role === "user" ? "flex-end" : "flex-start", animation: "fadeIn 0.3s ease" }}>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 8, flexDirection: msg.role === "user" ? "row-reverse" : "row" }}>
                  {msg.role === "assistant" && (
                    <div style={{ width: 28, height: 28, borderRadius: 8, background: "linear-gradient(135deg, #00d4ff, #7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>🧠</div>
                  )}
                  <div style={{ maxWidth: "72%", padding: "12px 16px", borderRadius: msg.role === "user" ? "14px 14px 4px 14px" : "14px 14px 14px 4px", background: msg.role === "user" ? "linear-gradient(135deg, #7c3aed, #6d28d9)" : "#131d35", border: msg.role === "assistant" ? "1px solid #1e2d50" : "none", fontSize: 13.5, lineHeight: 1.6 }}>
                    {msg.content}
                  </div>
                </div>
                <div style={{ fontSize: 10, color: "#64748b", marginTop: 4, paddingLeft: msg.role === "assistant" ? 36 : 0 }}>{msg.time}</div>
              </div>
            ))}

            {/* Typing */}
            {isTyping && (
              <div style={{ display: "flex", alignItems: "flex-end", gap: 8, animation: "fadeIn 0.2s ease" }}>
                <div style={{ width: 28, height: 28, borderRadius: 8, background: "linear-gradient(135deg, #00d4ff, #7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🧠</div>
                <div style={{ padding: "10px 16px", borderRadius: "14px 14px 14px 4px", background: "#131d35", border: "1px solid #1e2d50" }}>
                  <div style={{ display: "flex", gap: 4 }}>
                    {[0,1,2].map(i => <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: "#00d4ff", animation: `bounce 1.2s ease-in-out ${i*0.2}s infinite` }} />)}
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input */}
          <div style={{ padding: "16px 20px", borderTop: "1px solid #1e2d50" }}>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-end", background: "#131d35", border: "1px solid #1e2d50", borderRadius: 12, padding: "8px 8px 8px 16px" }}>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                placeholder="Belgeniz hakkında bir soru sorun..."
                rows={1}
                style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: "#e2e8f0", fontSize: 13.5, resize: "none", fontFamily: "inherit", lineHeight: 1.6, paddingTop: 4 }}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim()}
                style={{ width: 38, height: 38, borderRadius: 8, border: "none", cursor: input.trim() ? "pointer" : "default", background: input.trim() ? "linear-gradient(135deg, #00d4ff, #7c3aed)" : "#1e2d50", color: "white", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", flexShrink: 0 }}
              >↑</button>
            </div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 8, textAlign: "center" }}>Enter ile gönder · Shift+Enter ile yeni satır</div>
          </div>
        </main>
      </div>
    </div>
  );
}