import { useState } from "react";
import Head from "next/head";

const SECTIONS = [
  ["company_overview","🏢","Company Overview"],
  ["business_model","⚙️","Business Model & Revenue Drivers"],
  ["investment_thesis","📈","Investment Thesis"],
  ["risk_factors","⚠️","Risk Factors"],
  ["comparable_companies","🔍","Comparable Companies"],
  ["recommendation","✅","Recommendation & Key Metrics"],
];

const STRATEGY_LABELS = {
  private_equity: "Private Equity",
  credit: "Credit / Distressed Debt",
  real_assets: "Real Assets",
  venture_capital: "Venture Capital",
};

export default function Home() {
  const [ticker, setTicker] = useState("");
  const [strategy, setStrategy] = useState("private_equity");
  const [loading, setLoading] = useState(false);
  const [memo, setMemo] = useState(null);
  const [activeSection, setActiveSection] = useState("company_overview");
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState("");

  async function generate() {
    if (!ticker.trim() || loading) return;
    setLoading(true); setMemo(null); setError(""); setProgress(0);

    const steps = [
      [15,"🔍 Searching market data..."],
      [35,"📊 Pulling financials & filings..."],
      [55,"🧠 Analyzing fundamentals..."],
      [72,"📝 Building investment thesis..."],
      [88,"✨ Finalizing memo..."],
    ];
    let si = 0;
    const timer = setInterval(() => {
      if (si < steps.length) { setProgress(steps[si][0]); setStatusMsg(steps[si][1]); si++; }
    }, 1800);

    try {
      const res = await fetch("/api/memo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticker, strategy: STRATEGY_LABELS[strategy] }),
      });
      clearInterval(timer);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setProgress(100); setStatusMsg("✅ Done!");
      setMemo(data); setActiveSection("company_overview");
    } catch (e) {
      clearInterval(timer);
      setError("Error: " + e.message);
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(0), 800);
    }
  }

  const s = {
    card: { background:"linear-gradient(135deg,#0f1829,#141e35)", border:"1px solid #1e2d4a", borderRadius:16, padding:28, marginBottom:20 },
    label: { display:"block", fontSize:11, color:"#7a8aaa", marginBottom:8, letterSpacing:1, textTransform:"uppercase" },
    input: { width:"100%", background:"#080d1a", border:"1px solid #1e2d4a", borderRadius:8, padding:"12px 16px", color:"#e8eaf0", fontSize:14, outline:"none" },
  };

  return (
    <>
      <Head><title>Cerberus Research Intelligence</title></Head>
      <div style={{ fontFamily:"'Inter',-apple-system,sans-serif", minHeight:"100vh", background:"#0a0e1a", color:"#e8eaf0" }}>

        {/* Header */}
        <div style={{ background:"linear-gradient(135deg,#0d1321,#1a2340)", borderBottom:"1px solid #1e2d4a", padding:"20px 32px", display:"flex", alignItems:"center", gap:16 }}>
          <div style={{ width:40, height:40, background:"linear-gradient(135deg,#c8a96e,#e8c88a)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, fontWeight:800, color:"#0a0e1a" }}>C</div>
          <div>
            <div style={{ fontSize:16, fontWeight:700, letterSpacing:0.5 }}>Cerberus Research Intelligence</div>
            <div style={{ fontSize:11, color:"#7a8aaa", letterSpacing:1, textTransform:"uppercase" }}>AI-Powered Investment Memo Generator</div>
          </div>
          <div style={{ marginLeft:"auto", background:"#0d2a1a", border:"1px solid #1a5c2a", borderRadius:20, padding:"4px 14px", fontSize:11, color:"#4caf7d", fontWeight:600 }}>● LIVE</div>
        </div>

        <div style={{ maxWidth:1100, margin:"0 auto", padding:"32px 24px" }}>

          {/* Input */}
          <div style={s.card}>
            <div style={{ fontSize:13, color:"#7a8aaa", marginBottom:20, letterSpacing:0.5, textTransform:"uppercase", fontWeight:600 }}>Generate Investment Memo</div>
            <div style={{ display:"flex", gap:16, flexWrap:"wrap", alignItems:"flex-end" }}>
              <div style={{ flex:1, minWidth:180 }}>
                <label style={s.label}>Company / Ticker</label>
                <input value={ticker} onChange={e => setTicker(e.target.value)} onKeyDown={e => e.key==="Enter" && generate()}
                  placeholder="e.g. AAPL, Tesla, Blackstone" style={s.input} />
              </div>
              <div style={{ flex:1, minWidth:200 }}>
                <label style={s.label}>Strategy Lens</label>
                <select value={strategy} onChange={e => setStrategy(e.target.value)} style={s.input}>
                  {Object.entries(STRATEGY_LABELS).map(([v,l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              <button onClick={generate} disabled={loading || !ticker.trim()} style={{
                background: loading ? "#1e2d4a" : "linear-gradient(135deg,#c8a96e,#e8c88a)",
                color: loading ? "#7a8aaa" : "#0a0e1a", border:"none", borderRadius:8,
                padding:"12px 28px", fontSize:14, fontWeight:700,
                cursor: loading ? "not-allowed" : "pointer", whiteSpace:"nowrap"
              }}>
                {loading ? "Analyzing..." : "Generate Memo →"}
              </button>
            </div>

            {loading && (
              <div style={{ marginTop:20 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                  <span style={{ fontSize:12, color:"#7a8aaa" }}>{statusMsg}</span>
                  <span style={{ fontSize:12, color:"#c8a96e" }}>{progress}%</span>
                </div>
                <div style={{ background:"#080d1a", borderRadius:4, height:4, overflow:"hidden" }}>
                  <div style={{ height:"100%", background:"linear-gradient(90deg,#c8a96e,#e8c88a)", width:`${progress}%`, transition:"width 0.6s ease", borderRadius:4 }} />
                </div>
              </div>
            )}
            {error && <div style={{ marginTop:16, color:"#e05c5c", fontSize:13, background:"#1a0808", border:"1px solid #4a1010", borderRadius:8, padding:"10px 14px" }}>{error}</div>}
          </div>

          {/* Memo */}
          {memo && (
            <div>
              <div style={s.card}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:16 }}>
                  <div>
                    <div style={{ fontSize:11, color:"#c8a96e", letterSpacing:2, textTransform:"uppercase", marginBottom:8, fontWeight:600 }}>Investment Research Memo · {memo.date}</div>
                    <div style={{ fontSize:28, fontWeight:800, marginBottom:4 }}>{memo.company_name}</div>
                    <div style={{ display:"flex", gap:12, alignItems:"center", flexWrap:"wrap" }}>
                      <span style={{ background:"#1e2d4a", borderRadius:6, padding:"3px 10px", fontSize:12, color:"#a0b0cc", fontWeight:600 }}>{memo.ticker}</span>
                      <span style={{ color:"#7a8aaa" }}>{memo.sector}</span>
                      <span style={{ color:"#7a8aaa" }}>·</span>
                      <span style={{ color:"#7a8aaa" }}>{STRATEGY_LABELS[strategy]}</span>
                    </div>
                  </div>
                  <div style={{ background:"linear-gradient(135deg,#0d2010,#0a1a0d)", border:"1px solid #1a5c2a", borderRadius:12, padding:"14px 20px", maxWidth:280 }}>
                    <div style={{ fontSize:11, color:"#4caf7d", letterSpacing:1, textTransform:"uppercase", marginBottom:6 }}>Analyst Verdict</div>
                    <div style={{ fontSize:13, fontWeight:600, lineHeight:1.4 }}>{memo.headline_verdict}</div>
                  </div>
                </div>
                {memo.key_stats && (
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))", gap:12, marginTop:24 }}>
                    {memo.key_stats.map((st, i) => (
                      <div key={i} style={{ background:"#080d1a", borderRadius:10, padding:"12px 16px", border:"1px solid #1e2d4a" }}>
                        <div style={{ fontSize:10, color:"#7a8aaa", letterSpacing:1, textTransform:"uppercase", marginBottom:4 }}>{st.label}</div>
                        <div style={{ fontSize:15, fontWeight:700, color:"#c8a96e" }}>{st.value}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display:"flex", gap:20, alignItems:"flex-start" }}>
                <div style={{ width:200, flexShrink:0 }}>
                  {SECTIONS.map(([key, icon, label]) => (
                    <button key={key} onClick={() => setActiveSection(key)} style={{
                      display:"block", width:"100%", textAlign:"left",
                      background: activeSection===key ? "linear-gradient(135deg,#1a2a4a,#1e3055)" : "transparent",
                      border: activeSection===key ? "1px solid #2a4a8a" : "1px solid transparent",
                      borderRadius:10, padding:"10px 14px", marginBottom:6,
                      color: activeSection===key ? "#e8eaf0" : "#7a8aaa",
                      fontSize:12, fontWeight: activeSection===key ? 600 : 400, cursor:"pointer",
                    }}>
                      <span style={{ marginRight:8 }}>{icon}</span>{label}
                    </button>
                  ))}
                </div>
                <div style={{ flex:1, ...s.card, marginBottom:0 }}>
                  <div style={{ fontSize:11, color:"#c8a96e", letterSpacing:2, textTransform:"uppercase", marginBottom:12, fontWeight:600 }}>
                    {SECTIONS.find(s => s[0]===activeSection)?.[1]} {SECTIONS.find(s => s[0]===activeSection)?.[2]}
                  </div>
                  <div style={{ fontSize:14, color:"#c8d0e0", lineHeight:1.85 }}>
                    {memo[activeSection]?.split("\n").map((p,i) => p.trim() && <p key={i} style={{ marginBottom:16 }}>{p}</p>)}
                  </div>
                </div>
              </div>

              <div style={{ marginTop:20, padding:"16px 20px", background:"#0a0e1a", border:"1px solid #1e2d4a", borderRadius:10, fontSize:11, color:"#4a5a7a", lineHeight:1.6 }}>
                <strong style={{ color:"#7a8aaa" }}>Disclaimer:</strong> This memo was generated by an AI research assistant for illustrative and educational purposes only. It does not constitute financial advice or an offer to buy or sell securities. Always conduct independent due diligence.
              </div>
            </div>
          )}

          {!memo && !loading && (
            <div style={{ textAlign:"center", padding:"60px 20px", color:"#3a4a6a" }}>
              <div style={{ fontSize:48, marginBottom:16 }}>📊</div>
              <div style={{ fontSize:16, fontWeight:600, marginBottom:8, color:"#4a5a7a" }}>Enter a company above to generate an institutional research memo</div>
              <div style={{ fontSize:13 }}>Powered by Claude · Cerberus strategy-aware</div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}