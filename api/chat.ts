import { getAI, readBody } from './_gemini.js';

const SYSTEM = `You are a friendly and helpful agent for an app called AmalaSpots. Your goal is to help users add new Amala spots. Be conversational and guide them through the process. When they are done, say a specific phrase: "SUBMISSION_COMPLETE".`;

type Turn = { sender: 'ai' | 'user'; text: string };

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const body = readBody(req);
  const history: Turn[] = Array.isArray(body.history) ? body.history.slice(-20) : [];
  const message = String(body.message || '').slice(0, 2000);
  if (!message) return res.status(400).json({ error: 'Empty message.' });

  const contents = [
    ...history.map((t) => ({ role: t.sender === 'ai' ? 'model' : 'user', parts: [{ text: String(t.text).slice(0, 2000) }] })),
    { role: 'user', parts: [{ text: message }] },
  ];

  try {
    const response = await getAI().models.generateContent({
      model: 'gemini-2.5-flash',
      contents,
      config: { systemInstruction: SYSTEM },
    });
    res.status(200).json({ text: response.text || '' });
  } catch (e: any) {
    console.error('chat failed', e);
    res.status(502).json({ error: 'The AI agent is unavailable right now.' });
  }
}
