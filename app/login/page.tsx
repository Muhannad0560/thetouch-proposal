'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Logo } from '@/components/ui/Logo'
import { Button } from '@/components/ui/Button'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/dashboard` },
    })
    if (error) {
      setError(error.message)
    } else {
      setSent(true)
    }
    setLoading(false)
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4">
      {/* Background glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #8B20D0, transparent 70%)' }} />
      </div>

      <div className="w-full max-w-sm animate-fade-up">
        <div className="flex justify-center mb-10">
          <Logo size={40} />
        </div>

        {sent ? (
          <div className="text-center">
            <div className="text-4xl mb-4">📬</div>
            <h1 className="text-xl font-bold mb-2">Check your email</h1>
            <p className="text-white/50 text-sm leading-relaxed">
              We sent a magic link to <span className="text-white/70 font-medium">{email}</span>.
              Click it to sign in — no password needed.
            </p>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-center mb-2">Welcome back</h1>
            <p className="text-white/40 text-sm text-center mb-8">
              Enter your email to receive a sign-in link
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <div>
                <label htmlFor="email" className="sr-only">Email address</label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-white/25 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors text-sm"
                />
              </div>

              {error && (
                <p className="text-red-400 text-xs" role="alert">{error}</p>
              )}

              <Button type="submit" size="lg" disabled={loading} className="w-full mt-1">
                {loading ? 'Sending…' : 'Send magic link'}
              </Button>
            </form>
          </>
        )}
      </div>
    </main>
  )
}
