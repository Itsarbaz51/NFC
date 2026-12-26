export async function POST(req) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return Response.json({ error: "GEMINI_API_KEY is not configured" }, { status: 503 });
  const body = await req.json();
  const businessName = String(body.businessName || "the business").slice(0, 120);
  const category = String(body.category || "business").slice(0, 80);
  const location = String(body.location || "").slice(0, 120);
  const refresh = String(body.refresh || Date.now());
  const prompt = `Create exactly 3 fresh, different, natural Google review suggestions for ${businessName}, a ${category}${location ? ` located in ${location}` : ""}. Use the business name, location, and category to make the context relevant. Do not use generic templates, repeat common wording, or invent specific facts, prices, staff names, or claims. Each suggestion should sound like a real customer and be 1-2 sentences. Variation token: ${refresh}. Return only a JSON array of 3 strings.`;
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.8, responseMimeType: "application/json" } }),
  });
  if (!response.ok) {
    const details = await response.text();
    console.error("Gemini review generation failed", response.status, details);
    return Response.json({ error: `Gemini API error (${response.status})` }, { status: 502 });
  }
  const result = await response.json();
  try {
    const suggestions = JSON.parse(result.candidates?.[0]?.content?.parts?.[0]?.text || "[]");
    if (!Array.isArray(suggestions) || suggestions.length === 0) throw new Error("Invalid AI response");
    return Response.json({ suggestions: suggestions.slice(0, 3).map(String) });
  } catch {
    return Response.json({ error: "AI returned an invalid response" }, { status: 502 });
  }
}
