export async function POST(req) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return Response.json({ error: "GEMINI_API_KEY is not configured" }, { status: 503 });
  const body = await req.json();
  const businessName = String(body.businessName || "the business").slice(0, 120);
  const category = String(body.category || "business").slice(0, 80);
  const location = String(body.location || "").slice(0, 120);
  const prompt = `Write exactly 3 short, natural Google review suggestions for ${businessName}, a ${category}${location ? ` located in ${location}` : ""}. Mention only general positive experience, service, product quality, or atmosphere. Do not invent specific facts, prices, staff names, or claims. Return only a JSON array of 3 strings.`;
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.8, responseMimeType: "application/json" } }),
  });
  if (!response.ok) return Response.json({ error: "AI review generation failed" }, { status: 502 });
  const result = await response.json();
  try {
    const suggestions = JSON.parse(result.candidates?.[0]?.content?.parts?.[0]?.text || "[]");
    if (!Array.isArray(suggestions) || suggestions.length === 0) throw new Error("Invalid AI response");
    return Response.json({ suggestions: suggestions.slice(0, 3).map(String) });
  } catch {
    return Response.json({ error: "AI returned an invalid response" }, { status: 502 });
  }
}
