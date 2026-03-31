'use client';
import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import styles from './SearchForm.module.css';

export default function SearchForm({ onSearch, isLoading }) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    onSearch(query);
    setQuery(''); // ✅ auto-clears after submit
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <input
        type="text"
        className={styles.input}
        placeholder="e.g. something scary, a feel-good romance, mind-bending sci-fi..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        disabled={isLoading}
      />
      <button type="submit" className={styles.button} disabled={isLoading || !query.trim()}>
        {isLoading ? (
          <span className={styles.loadingDot}>Finding...</span>
        ) : (
          <>
            <Sparkles size={16} />
            Inspire Me
          </>
        )}
      </button>
    </form>
  );
}