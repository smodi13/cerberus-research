export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { ticker, strategy } = req.body;
  if (!ticker || !strategy) return res.status(400).json({ error: "Missing ticker or strategy" });

  const prompt = `You are a senior investment analyst at Cerberus Capital Management, a leading alternative investment firm with ~$70B AUM across private equity, credit, and real assets strategies.

Generate a detailed institutional-quality investment research memo for: ${ticker.toUpperCase()}
Investment strategy lens: ${strategy}

Respond ONLY with a raw JSON object. No markdown. No backticks. No explanation. Start with { and end with }.

{
  "company_name": "Full legal company name",
  "ticker": "Ticker or N/A",
  "sector": "Sector",
  "date": "March 2026",
  "company_overview": "3-4 paragraphs on history, size, market position, and what the company does.",
  "business_model": "3-4 paragraphs on revenue drivers, unit economics, and competitive moat.",
  "investment_thesis": "3-4 paragraphs on the bull case, catalysts, and attractiveness from a ${strategy} perspective.",
  "risk_factors": "3-4 paragraphs on macro, competitive, operational, and regulatory risks.",
  "comparable_companies": "3-4 paragraphs on key comps, valuation multiples, and peer positioning.",
  "recommendation": "3-4 paragraphs with a clear Buy/Hold/Sell or Invest/Pass call, key metrics, and entry considerations.",
  "headline_verdict": "One strong sentence verdict.",
  "key_stats": [
    {"label":"Market Cap","value":"..."},
    {"label":"EV/EBITDA","value":"..."},
    {"label":"Revenue Growth","value":"..."},
    {"label":"Gross Margin","value":"..."},
    {"label":"Net Debt/EBITDA","value":"..."},
    {"label":"Upside Target","value":"..."}
  ]
}`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4000,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      return res.status(response.status).json({ error: err?.error?.message || "API error" });
    }

    const data = await response.json();
    const text = data.content.filter(b => b.type === "text").map(b => b.text).join("");
    const clean = text.replace(/^```[a-z]*\n?/i, "").replace(/```$/, "").trim();
    const start = clean.indexOf("{"), end = clean.lastIndexOf("}");
    if (start === -1 || end === -1) return res.status(500).json({ error: "Failed to parse response" });

    const memo = JSON.parse(clean.slice(start, end + 1));
    return res.status(200).json(memo);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
