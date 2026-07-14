'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DevLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('student@example.com');
  const [name, setName] = useState('Student User');
  const [status, setStatus] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('Signing you in...');

    const response = await fetch('/api/dev-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name }),
    });

    if (response.ok) {
      router.push('/dashboard');
      return;
    }

    const data = await response.json().catch(() => ({}));
    setStatus(data.error || 'Login failed');
  };

  useEffect(() => {
    const saved = localStorage.getItem('studentName');
    if (saved) {
      setName(saved);
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <form onSubmit={handleLogin} className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Student login</h1>
        <p className="mt-2 text-sm text-slate-600">Create or sign in instantly with a simple student account.</p>

        <label className="mt-5 block text-left text-sm font-medium text-slate-700">
          Name
          <input
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Morgan"
            required
          />
        </label>

        <label className="mt-4 block text-left text-sm font-medium text-slate-700">
          Email
          <input
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@example.com"
            required
          />
        </label>

        <button
          type="submit"
          className="mt-6 w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Continue
        </button>

        {status ? <p className="mt-3 text-sm text-slate-600">{status}</p> : null}
      </form>
    </div>
  );
}
