'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (res.ok) {
        router.push('/admin/dashboard');
      } else {
        const data = await res.json() as { error?: string };
        setError(data.error ?? 'Login failed');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black tracking-widest text-red-600 uppercase mb-1">Spectre</h1>
          <p className="text-zinc-400 text-sm">Admin Portal</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-zinc-900 rounded-xl p-8 border border-zinc-800 space-y-4">
          {error && (
            <div className="bg-red-950/50 border border-red-800 text-red-300 text-sm px-3 py-2.5 rounded-md">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs text-zinc-400 uppercase tracking-wider font-medium mb-1.5">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
              className="w-full bg-zinc-800 text-white rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 border border-zinc-700"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 uppercase tracking-wider font-medium mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full bg-zinc-800 text-white rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 border border-zinc-700"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 disabled:bg-zinc-700 text-white py-2.5 rounded-md font-semibold transition-colors text-sm mt-2"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center mt-4">
          <a href="/" className="text-zinc-500 hover:text-zinc-300 text-xs transition-colors">
            Back to library
          </a>
        </p>
      </div>
    </main>
  );
}
