'use client';
import { useState } from 'react';
import SearchForm from '@/components/SearchForm';
import MovieCard from '@/components/MovieCard';
import styles from './page.module.css';

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [lastQuery, setLastQuery] = useState('');

  const handleSearch = async (query) => {
    setIsLoading(true);
    setError(null);
    setMovies([]);
    setLastQuery(query);

    try {
      const response = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preferences: query }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to fetch recommendations.');
      }

      const data = await response.json();
      setMovies(data.movies);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadMore = async () => {
    setIsLoadingMore(true);
    setError(null);

    try {
      const response = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferences: `${lastQuery} — give me 16 MORE different movies, do not repeat any of these already shown: ${movies.map(m => m.title).join(', ')}`,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to load more.');
      }

      const data = await response.json();
      setMovies((prev) => [...prev, ...data.movies]); // ✅ appends below existing
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setIsLoadingMore(false);
    }
  };

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>CineMagic</h1>
        <p className={styles.subtitle}>
          Describe the exact vibe, mood, or plot you are looking for, and let our AI discover the perfect movies for you.
        </p>
      </header>

      <SearchForm onSearch={handleSearch} isLoading={isLoading} />

      {error && <div className={styles.errorState}>{error}</div>}

      {isLoading && (
        <div className={styles.emptyState}>Finding your perfect movies...</div>
      )}

      {movies.length > 0 && (
        <>
          <div className={styles.grid}>
            {movies.map((movie, idx) => (
              <div key={`${movie.title}-${idx}`} className="animate-fade-in"
                style={{ animationDelay: `${(idx % 16) * 0.05}s` }}>
                <MovieCard movie={movie} />
              </div>
            ))}
          </div>

          {/* Load More Button */}
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '40px', marginBottom: '40px' }}>
            <button
              onClick={handleLoadMore}
              disabled={isLoadingMore}
              style={{
                padding: '14px 48px',
                borderRadius: '999px',
                border: '1px solid rgba(139, 92, 246, 0.5)',
                background: isLoadingMore ? 'rgba(139,92,246,0.1)' : 'transparent',
                color: isLoadingMore ? '#6b6b80' : '#a78bfa',
                fontSize: '15px',
                fontWeight: 600,
                cursor: isLoadingMore ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {isLoadingMore ? 'Loading more...' : '+ Load more movies'}
            </button>
          </div>
        </>
      )}

      {!isLoading && !error && movies.length === 0 && (
        <div className={styles.emptyState}>
          Your cinematic journey starts here. Tell us what you want to watch.
        </div>
      )}
    </main>
  );
}