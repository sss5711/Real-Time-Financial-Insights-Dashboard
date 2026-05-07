import axios from 'axios';

const NEWS_BASE = 'https://newsapi.org/v2';
const API_KEY = process.env.NEWS_API_KEY;

/**
 * Fetch recent news headlines for a symbol or company name.
 */
export async function fetchNews(query, pageSize = 5) {
  if (!API_KEY || API_KEY === 'your_newsapi_key_here') {
    return { articles: [], note: 'NEWS_API_KEY not configured' };
  }

  try {
    const { data } = await axios.get(`${NEWS_BASE}/everything`, {
      params: {
        q: query,
        pageSize,
        sortBy: 'publishedAt',
        language: 'en',
        apiKey: API_KEY,
      },
      timeout: 8000,
    });
    return {
      articles: (data.articles || []).map((a) => ({
        title: a.title,
        description: a.description,
        url: a.url,
        source: a.source?.name,
        publishedAt: a.publishedAt,
      })),
    };
  } catch (err) {
    console.error('News fetch failed:', err.message);
    return { articles: [], error: err.message };
  }
}
