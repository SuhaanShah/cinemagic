import './globals.css';

export const metadata = {
  title: 'AI Movie Recommender',
  description: 'AI-powered movie recommendations using Grok',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
