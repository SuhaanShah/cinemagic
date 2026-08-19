'use client';
import styles from './MovieCard.module.css';

const genreGradients = {
  'Horror': 'linear-gradient(135deg, #1a0a0a, #4a0a0a)',
  'Thriller': 'linear-gradient(135deg, #0a0a1a, #1a1a4a)',
  'Sci-Fi': 'linear-gradient(135deg, #0a1a2a, #0a2a4a)',
  'Drama': 'linear-gradient(135deg, #1a1a0a, #2a2a0a)',
  'Romance': 'linear-gradient(135deg, #2a0a1a, #4a0a2a)',
  'Comedy': 'linear-gradient(135deg, #1a2a0a, #2a4a0a)',
  'Action': 'linear-gradient(135deg, #1a0a00, #3a1a00)',
  'Adventure': 'linear-gradient(135deg, #001a1a, #003a2a)',
  'Animation': 'linear-gradient(135deg, #1a001a, #3a003a)',
  'Crime': 'linear-gradient(135deg, #0a0a0a, #2a2a2a)',
  'Fantasy': 'linear-gradient(135deg, #1a0a2a, #2a0a4a)',
  'Mystery': 'linear-gradient(135deg, #0a0a1a, #1a0a2a)',
  'default': 'linear-gradient(135deg, #1a1a2a, #2a2a4a)',
};

const genreIcons = {
  'Horror': '👻', 'Thriller': '🔪', 'Sci-Fi': '🚀',
  'Drama': '🎭', 'Romance': '❤️', 'Comedy': '😂',
  'Action': '💥', 'Adventure': '🗺️', 'Animation': '✨',
  'Crime': '🕵️', 'Fantasy': '🧙', 'Mystery': '🔍',
};

export default function MovieCard({ movie }) {
  const primaryGenre = movie.genres?.[0] || 'default';
  const gradient = genreGradients[primaryGenre] || genreGradients['default'];
  const icon = genreIcons[primaryGenre] || '🎬';
const imdbUrl = movie.imdb_id
  ? `https://www.imdb.com/title/${movie.imdb_id}/`
  : `https://www.imdb.com/find/?q=${encodeURIComponent(movie.title + ' ' + movie.year)}`;
  return (
    <a href={imdbUrl} target="_blank" rel="noopener noreferrer" className={styles.card}>

      {/* Poster */}
      <div className={styles.thumbnail} style={{ background: gradient }}>
        {movie.poster ? (
          <img src={movie.poster} alt={movie.title} className={styles.poster} />
        ) : (
          <span className={styles.genreIcon}>{icon}</span>
        )}
        {movie.rating && (
          <div className={styles.ratingBadge}>⭐ {movie.rating}</div>
        )}
        <div className={styles.imdbBadge}>IMDB ↗</div>
      </div>

      {/* Info */}
      <div className={styles.info}>
        <div className={styles.titleRow}>
          <h3 className={styles.title}>{movie.title}</h3>
          <span className={styles.year}>{movie.year}</span>
        </div>

        <div className={styles.genres}>
          {movie.genres?.map((g) => (
            <span key={g} className={styles.genre}>{g}</span>
          ))}
          {movie.runtime && (
            <span className={styles.runtime}>🕐 {movie.runtime}</span>
          )}
        </div>

        <p className={styles.synopsis}>{movie.synopsis}</p>
        <p className={styles.reason}>✦ {movie.reason}</p>
      </div>

    </a>
  );
}