import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageSquare, Eye, EyeOff, ArrowRight, Sparkles, Shield, Lock } from 'lucide-react'

// Floating particles for background
const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  size: Math.random() * 4 + 2,
  x: Math.random() * 100,
  y: Math.random() * 100,
  delay: Math.random() * 4,
  duration: 4 + Math.random() * 4,
}))

export default function LoginPage({ onLogin, onGoRegister }) {
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [status, setStatus] = useState('idle') // idle | loading | error | success
  const [errorMsg, setErrorMsg] = useState('')
  const [focusedField, setFocusedField] = useState(null)

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) {
      setErrorMsg('Please fill in all fields.')
      setStatus('error')
      return
    }
    setStatus('loading')
    setErrorMsg('')

    // Simulate auth (replace with real API call)
    await new Promise(r => setTimeout(r, 1400))

    // Demo: accept any credentials
    if (form.email && form.password.length >= 4) {
      setStatus('success')
      await new Promise(r => setTimeout(r, 600))
      onLogin({ email: form.email, name: form.email.split('@')[0] })
    } else {
      setErrorMsg('Invalid email or password. (Demo: use any email + 4+ char password)')
      setStatus('error')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-noir-900">
      {/* Animated background */}
      <div className="absolute inset-0 bg-hero-gradient" />
      <div className="absolute inset-0">
        {PARTICLES.map(p => (
          <motion.div
            key={p.id}
            className="absolute rounded-full bg-crimson-600/20"
            style={{ width: p.size, height: p.size, left: `${p.x}%`, top: `${p.y}%` }}
            animate={{ y: [-12, 12, -12], x: [-6, 6, -6], opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </div>

      {/* Large glow orbs */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(230,0,0,0.06) 0%, transparent 70%)' }}
        animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(153,0,0,0.05) 0%, transparent 70%)' }}
        animate={{ scale: [1.2, 1, 1.2], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Spinning decorative ring */}
      <motion.div
        className="absolute top-12 right-12 w-32 h-32 rounded-full border border-crimson-800/30 opacity-40"
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      />
      <motion.div
        className="absolute top-12 right-12 w-48 h-48 rounded-full border border-crimson-900/20 opacity-30"
        style={{ top: '2.5rem', right: '2.5rem', marginTop: '-1.5rem', marginRight: '-1.5rem' }}
        animate={{ rotate: -360 }}
        transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
      />

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="auth-card w-full max-w-md relative z-10 p-8"
      >
        {/* Top accent line */}
        <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-crimson-600/60 to-transparent" />

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex items-center justify-center mb-8"
        >
          <div className="relative">
            <motion.div
              className="absolute inset-0 rounded-2xl bg-crimson-600/20 blur-lg"
              animate={{ opacity: [0.4, 0.8, 0.4] }}
              transition={{ duration: 2.5, repeat: Infinity }}
            />
            <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-crimson-700 to-crimson-900 border border-crimson-600/40 flex items-center justify-center shadow-red">
              <MessageSquare className="w-7 h-7 text-white" />
            </div>
          </div>
        </motion.div>

        {/* Heading */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-center mb-8">
          <h1 className="font-display text-3xl font-semibold text-white mb-2">
            Welcome back
          </h1>
          <p className="text-gray-500 text-sm font-body">Sign in to your WhatsInsight account</p>
        </motion.div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}>
            <label className="block text-xs font-medium text-gray-500 mb-1.5 font-body uppercase tracking-wider">Email</label>
            <div className={`relative transition-all duration-200 ${focusedField === 'email' ? 'drop-shadow-[0_0_8px_rgba(230,0,0,0.2)]' : ''}`}>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                placeholder="you@example.com"
                className="auth-input"
                autoComplete="email"
              />
            </div>
          </motion.div>

          {/* Password */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-gray-500 font-body uppercase tracking-wider">Password</label>
              <button type="button" className="text-xs text-crimson-500 hover:text-crimson-400 font-body transition-colors">Forgot password?</button>
            </div>
            <div className={`relative transition-all duration-200 ${focusedField === 'password' ? 'drop-shadow-[0_0_8px_rgba(230,0,0,0.2)]' : ''}`}>
              <input
                type={showPw ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={handleChange}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                placeholder="••••••••"
                className="auth-input pr-12"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPw(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-crimson-400 transition-colors"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </motion.div>

          {/* Error */}
          <AnimatePresence>
            {status === 'error' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2 px-4 py-3 rounded-xl bg-crimson-900/30 border border-crimson-700/40 text-crimson-400 text-xs font-body"
              >
                <Shield className="w-3.5 h-3.5 shrink-0" />
                {errorMsg}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            <button type="submit" disabled={status === 'loading'} className="auth-btn flex items-center justify-center gap-2 mt-2">
              {status === 'loading' ? (
                <>
                  <motion.div
                    className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                  />
                  Signing in…
                </>
              ) : status === 'success' ? (
                <>
                  <Sparkles className="w-4 h-4" />
                  Authenticated!
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  Sign In
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </motion.div>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-white/[0.06]" />
          <span className="text-xs text-gray-600 font-body">New here?</span>
          <div className="flex-1 h-px bg-white/[0.06]" />
        </div>

        {/* Register link */}
        <motion.button
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }}
          onClick={onGoRegister}
          className="w-full py-3 rounded-xl border border-white/[0.08] text-gray-400 text-sm font-body font-medium
                     hover:border-crimson-700/50 hover:text-crimson-400 transition-all duration-200"
        >
          Create an account
        </motion.button>

        {/* Bottom decoration */}
        <div className="absolute bottom-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-crimson-900/40 to-transparent" />
      </motion.div>

      {/* Brand tagline */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
        className="absolute bottom-8 left-0 right-0 text-center text-xs text-gray-700 font-body"
      >
        WhatsInsight · AI-Powered Chat Analytics
      </motion.div>
    </div>
  )
}
