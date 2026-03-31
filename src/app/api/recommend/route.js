import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req) {
  try {
    const { preferences } = await req.json();

    if (!preferences) {
      return NextResponse.json({ error: 'Preferences are required' }, { status: 400 });
    }

    const systemPrompt = `You are a world-class movie recommendation expert.
The user will describe what they want to watch.
You must respond with EXACTLY 16 real movie recommendations.
Your response MUST be ONLY a valid JSON object with no markdown formatting:
{
  "movies": [
    {
      "title": "Exact Movie Title",
      "year": 2023,
      "genres": ["Sci-Fi", "Drama"],
      "synopsis": "A brief 2-sentence synopsis emphasizing why it matches.",
      "reason": "1-sentence specific reason it fits the user's prompt."
    }
  ]
}
Only recommend real, well-known movies. Do not include any other text, just the raw JSON.`;

    const response = await client.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: preferences }
      ],
      temperature: 0.7,
    });

    const messageContent = response.choices[0].message.content.trim();

    let parsedData;
    try {
      const cleanJson = messageContent
        .replace(/^```json/i, '').replace(/^```/i, '').replace(/```$/i, '').trim();
      parsedData = JSON.parse(cleanJson);
    } catch (e) {
      console.error('JSON Parse Error:', e);
      throw new Error('Failed to parse response. Please try again.');
    }

    const omdbKey = process.env.OMDB_API_KEY;

    // Search OMDB by title + year — much more accurate than using AI-generated IDs
    const moviesWithPosters = await Promise.all(
      parsedData.movies.map(async (movie) => {
        try {
          const omdbRes = await fetch(
            `https://www.omdbapi.com/?t=${encodeURIComponent(movie.title)}&y=${movie.year}&type=movie&apikey=${omdbKey}`
          );
          const omdbData = await omdbRes.json();

          if (omdbData.Response === 'True') {
            return {
              ...movie,
              poster: omdbData.Poster && omdbData.Poster !== 'N/A' ? omdbData.Poster : null,
              imdb_id: omdbData.imdbID,
              runtime: omdbData.Runtime && omdbData.Runtime !== 'N/A' ? omdbData.Runtime : null,
              rating: omdbData.imdbRating && omdbData.imdbRating !== 'N/A' ? omdbData.imdbRating : null,
            };
          } else {
            // Try without year if not found
            const retryRes = await fetch(
              `https://www.omdbapi.com/?t=${encodeURIComponent(movie.title)}&type=movie&apikey=${omdbKey}`
            );
            const retryData = await retryRes.json();
            if (retryData.Response === 'True') {
              return {
                ...movie,
                poster: retryData.Poster && retryData.Poster !== 'N/A' ? retryData.Poster : null,
                imdb_id: retryData.imdbID,
                runtime: retryData.Runtime && retryData.Runtime !== 'N/A' ? retryData.Runtime : null,
                rating: retryData.imdbRating && retryData.imdbRating !== 'N/A' ? retryData.imdbRating : null,
              };
            }
            return { ...movie, poster: null, imdb_id: null };
          }
        } catch {
          return { ...movie, poster: null, imdb_id: null };
        }
      })
    );

    return NextResponse.json({ movies: moviesWithPosters });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}