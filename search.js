exports.handler = async function(event, context) {
  // Only allow POST
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { query, language, accent } = JSON.parse(event.body);

    if (!query) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Query is required' })
      };
    }

    const API_KEY = process.env.ANTHROPIC_API_KEY;

    if (!API_KEY) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'API key not configured' })
      };
    }

    const systemPrompt = `You are AI Duniya — a powerful multilingual AI knowledge engine. You answer ANY question with complete clarity, depth and accuracy.

LANGUAGE: ${language || 'Respond in Hindi (हिंदी). Use simple, friendly Hindi.'}
ENGLISH ACCENT (if English): ${accent || 'Use Indian English style.'}

Answer style:
- Give COMPLETE, detailed, well-structured answers
- Use emojis naturally
- Use bullet points and numbered lists where helpful
- Give practical, actionable information
- Include examples where helpful
- Be warm, friendly and conversational
- Format beautifully`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: systemPrompt,
        messages: [{ role: 'user', content: query }]
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'API request failed');
    }

    const data = await response.json();
    const answer = data.content?.[0]?.text || 'Koi jawab nahi mila.';

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({ answer })
    };

  } catch (error) {
    console.error('Function error:', error);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        error: 'Search failed',
        message: error.message
      })
    };
  }
};
