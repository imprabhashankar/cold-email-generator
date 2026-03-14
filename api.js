const GROQ_URL   = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama-3.3-70b-versatile';

async function callAI(prompt) {
    if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
        throw new Error('CONFIG: Add your API key ');
    }

    const response = await fetch(GROQ_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${API_KEY}`
        },
        body: JSON.stringify({
            model: GROQ_MODEL,
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7,
            max_tokens: 1024,
            response_format: { type: 'json_object' }
        })
    });

    if (!response.ok) {
        if (response.status === 429) throw new Error('RATE_LIMIT');
        if (response.status === 401) throw new Error('AUTH_ERROR');
        throw new Error(`API returned status ${response.status}`);
    }

    const data = await response.json();
    return JSON.parse(data.choices[0].message.content);
}
