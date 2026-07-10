import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Learning Platform',
  description: 'Personalized AI-powered learning roadmaps with quizzes and mentorship',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-300 antialiased">
        {children}
      </body>
    </html>
  );
}
