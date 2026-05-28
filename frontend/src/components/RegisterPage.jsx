import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageSquare, Eye, EyeOff, ArrowRight, Check, X, User, Mail, Lock, ChevronLeft } from 'lucide-react'

const PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  size: Math.random() * 3 + 2,
  x: Math.random() * 100,
  y: Math.random() * 100,
  delay: Math.random() * 5,
  duration: 5 + Math.random() * 5,
}))

const passwordRules = [
  { label: 'At least 8 characters', test: v => v.length >= 8 },
  { label: 'One uppercase letter', test: v => /[A-Z]/.test(v) },
  { label: 'One number', test: v => /\d/.test(v) },
]

const stepVariants = {
  enter: (dir) => ({ opacity: 0, x: dir > 0 ? 60 : -60 }),
  center: { opacity: 1, x: 0 },
  exit: (dir) => ({ opacity: 0, x: dir > 0 ? -60 : 60 }),
}

export default function RegisterPage({ onRegister, onGoLogin }) {
  const [step, setStep] = useState(1) // 1 = personal info, 2 = password, 3 = done
  const [dir, setDir] = useState(1)
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [showPw, setShowPw] = useState(false)
  const [status, setStatus] = useState('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const nextStep = () => {
    if (step === 1) {
      if (!form.name.trim() || !form.email.trim()) { setErrorMsg('Please fill in all fields.'); setStatus('error'); return }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { setErrorMsg('Please enter a valid email.'); setStatus('error'); return }
    }
    setErrorMsg(''); setStatus('idle')
    setDir(1); setStep(s => s + 1)
  }

  const prevStep = () => { setDir(-1); setStep(s => s - 1); setErrorMsg(''); setStatus('idle') }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!passwordRules.every(r => r.test(form.password))) { setErrorMsg('Password does not meet requirements.'); setStatus('error'); return }
    if (form.password !== form.confirm) { setErrorMsg('Passwords do not match.'); setStatus('error'); return }
    setStatus('loading')
    await new Promise(r => setTimeout(r, 1500))
    setStatus('success')
    setDir(1); setStep(3)
    await new Promise(r => setTimeout(r, 1800))
    onRegister({ email: form.email, name: form.name })
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-noir-900">
      {/* Background */}
      <div className="absolute inset-0 bg-hero-gradient" />
      <div className="absolute inset-0">
        {PARTICLES.map(p => (
          <motion.div key={p.id}
            className="absolute rounded-full bg-crimson-700/15"
            style={{ width: p.size, height: p.size, left: `${p.x}%`, top: `${p.y}%` }}
            animate={{ y: [-15, 15, -15], opacity: [0.15, 0.4, 0.15] }}
            transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </div>

      {/* Glow orbs */}
      <motion.div className="absolute top-1/3 right-1/3 w-80 h-80 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(230,0,0,0.07) 0%, transparent 70%)' }}
        animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 7, repeat: Infinity }} />

      {/* Spinning rings */}
      <motion.div className="absolute bottom-16 left-16 w-28 h-28 rounded-full border border-crimson-800/25 opacity-30"
        animate={{ rotate: 360 }} transition={{ duration: 15, repeat: Infinity, ease: 'linear' }} />
      <motion.div className="absolute bottom-10 left-10 w-48 h-48 rounded-full border border-crimson-900/15 opacity-20"
        animate={{ rotate: -360 }} transition={{ duration: 25, repeat: Infinity, ease: 'linear' }} />

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="auth-card w-full max-w-md relative z-10 p-8"
      >
        <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-crimson-600/60 to-transparent" />

        {/* Logo */}
        <div className="flex items-center justify-center mb-6">
          <div className="relative">
            <motion.div className="absolute inset-0 rounded-2xl bg-crimson-600/20 blur-lg"
              animate={{ opacity: [0.4, 0.8, 0.4] }} transition={{ duration: 2.5, repeat: Infinity }} />
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-crimson-700 to-crimson-900 border border-crimson-600/40 flex items-center justify-center shadow-red">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {[1, 2, 3].map(s => (
            <motion.div key={s}
              animate={{ width: s === step ? 28 : 8, backgroundColor: s <= step ? '#E60000' : '#2A2A2A' }}
              transition={{ duration: 0.3 }}
              className="h-2 rounded-full"
            />
          ))}
        </div>

        {/* Heading */}
        <div className="text-center mb-6">
          <h1 className="font-display text-3xl font-semibold text-white mb-1.5">
            {step === 3 ? 'Welcome!' : 'Create account'}
          </h1>
          <p className="text-gray-500 text-sm font-body">
            {step === 1 && 'Start your analytics journey'}
            {step === 2 && 'Secure your account'}
            {step === 3 && 'Your account is ready'}
          </p>
        </div>

        {/* Steps */}
        <div className="overflow-hidden">
          <AnimatePresence mode="wait" custom={dir}>
            {step === 1 && (
              <motion.div key="step1" custom={dir} variants={stepVariants}
                initial="enter" animate="center" exit="exit"
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1.5 font-body uppercase tracking-wider">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                      <input name="name" value={form.name} onChange={handleChange}
                        placeholder="John Doe" className="auth-input pl-10" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1.5 font-body uppercase tracking-wider">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                      <input name="email" type="email" value={form.email} onChange={handleChange}
                        placeholder="you@example.com" className="auth-input pl-10" />
                    </div>
                  </div>

                  <AnimatePresence>
                    {status === 'error' && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                        className="flex items-center gap-2 px-4 py-3 rounded-xl bg-crimson-900/30 border border-crimson-700/40 text-crimson-400 text-xs font-body">
                        <X className="w-3.5 h-3.5 shrink-0" />{errorMsg}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button type="button" onClick={nextStep} className="auth-btn flex items-center justify-center gap-2 mt-2">
                    Continue <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.form key="step2" custom={dir} variants={stepVariants}
                initial="enter" animate="center" exit="exit"
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                onSubmit={handleSubmit}
              >
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1.5 font-body uppercase tracking-wider">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                      <input name="password" type={showPw ? 'text' : 'password'} value={form.password} onChange={handleChange}
                        placeholder="Create a password" className="auth-input pl-10 pr-10" />
                      <button type="button" onClick={() => setShowPw(v => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-crimson-400 transition-colors">
                        {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {/* Password strength */}
                    <div className="mt-2 space-y-1.5">
                      {passwordRules.map(r => (
                        <div key={r.label} className="flex items-center gap-2">
                          <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center transition-all duration-200 ${r.test(form.password) ? 'bg-green-600' : 'bg-noir-500 border border-white/10'}`}>
                            {r.test(form.password) && <Check className="w-2 h-2 text-white" />}
                          </div>
                          <span className={`text-xs font-body transition-colors ${r.test(form.password) ? 'text-green-400' : 'text-gray-600'}`}>{r.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1.5 font-body uppercase tracking-wider">Confirm Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                      <input name="confirm" type="password" value={form.confirm} onChange={handleChange}
                        placeholder="Repeat password" className="auth-input pl-10" />
                      {form.confirm && (
                        <div className={`absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full flex items-center justify-center ${form.confirm === form.password ? 'bg-green-600' : 'bg-crimson-800'}`}>
                          {form.confirm === form.password ? <Check className="w-2.5 h-2.5 text-white" /> : <X className="w-2.5 h-2.5 text-white" />}
                        </div>
                      )}
                    </div>
                  </div>

                  <AnimatePresence>
                    {status === 'error' && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                        className="flex items-center gap-2 px-4 py-3 rounded-xl bg-crimson-900/30 border border-crimson-700/40 text-crimson-400 text-xs font-body">
                        <X className="w-3.5 h-3.5 shrink-0" />{errorMsg}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="flex gap-3">
                    <button type="button" onClick={prevStep} className="flex items-center justify-center gap-1.5 px-4 py-3.5 rounded-xl border border-white/[0.08] text-gray-400 text-sm font-body hover:border-crimson-700/40 transition-all">
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button type="submit" disabled={status === 'loading'} className="auth-btn flex-1 flex items-center justify-center gap-2">
                      {status === 'loading' ? (
                        <><motion.div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} />Creating account…</>
                      ) : <>Create Account <ArrowRight className="w-4 h-4" /></>}
                    </button>
                  </div>
                </div>
              </motion.form>
            )}

            {step === 3 && (
              <motion.div key="step3" custom={dir} variants={stepVariants}
                initial="enter" animate="center" exit="exit"
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="text-center py-4"
              >
                <motion.div
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 12 }}
                  className="w-16 h-16 rounded-full bg-green-600/20 border border-green-500/40 flex items-center justify-center mx-auto mb-4"
                >
                  <Check className="w-8 h-8 text-green-400" />
                </motion.div>
                <p className="text-gray-400 font-body text-sm">Account created for <span className="text-crimson-400">{form.email}</span></p>
                <p className="text-gray-600 text-xs mt-1 font-body">Redirecting you to the app…</p>
                <motion.div className="mt-4 h-1 bg-noir-600 rounded-full overflow-hidden mx-8">
                  <motion.div className="h-full bg-crimson-600 rounded-full" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 1.6, ease: 'linear' }} />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {step !== 3 && (
          <>
            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-white/[0.06]" />
              <span className="text-xs text-gray-600 font-body">Already have an account?</span>
              <div className="flex-1 h-px bg-white/[0.06]" />
            </div>
            <button onClick={onGoLogin}
              className="w-full py-3 rounded-xl border border-white/[0.08] text-gray-400 text-sm font-body font-medium hover:border-crimson-700/50 hover:text-crimson-400 transition-all duration-200">
              Sign in instead
            </button>
          </>
        )}

        <div className="absolute bottom-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-crimson-900/40 to-transparent" />
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
        className="absolute bottom-8 left-0 right-0 text-center text-xs text-gray-700 font-body">
        WhatsInsight · AI-Powered Chat Analytics
      </motion.div>
    </div>
  )
}
