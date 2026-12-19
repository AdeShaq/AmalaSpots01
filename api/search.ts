import { getAI, readBody } from './_gemini.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const query = String(readBody(req).query || '').trim().slice(0, 120);
  if (!query) return res.status(400).json({ error: 'Enter an area or spot to search for.' });

  const prompt = `Based on a real-time web search, find popular and trending Amala spots related to the query: "${query}". Focus on recent mentions from social media (like Instagram, X, and TikTok), food blogs, and news articles.
Return your findings as a JSON array of objects. Each object should represent an Amala spot and have the following properties:
- "place_id": a unique string identifier for the spot (can be generated, e.g., based on the name).
- "name": The name of the spot.
- "vicinity": The full and accurate street address for the spot. This is a mandatory field and must not be "address not available" or a vague location.
- "formatted_phone_number": The publicly listed phone number for the spot, if available. If not found, this should be an empty string or null.
- "description": A brief, engaging description (2-3 sentences) of why it's popular or trending.

ONLY return the JSON array. Do not include any other text, greetings, or explanations. The output must be valid JSON.`;

  try {
    const response = await getAI().models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { tools: [{ googleSearch: {} }] },
    });
    res.status(200).json({
      text: response.text || '',
      groundingChunks: response.candidates?.[0]?.groundingMetadata?.groundingChunks || null,
    });
  } catch (e: any) {
    console.error('search failed', e);
    res.status(502).json({ error: 'The AI search is unavailable right now. Please try again shortly.' });
  }
}
