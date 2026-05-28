import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileText, ChevronRight, Sparkles, BarChart2, Brain, Lock, Zap, AlertCircle, CheckCircle2, Loader2, TrendingUp, Clock, Heart } from 'lucide-react'
import axios from 'axios'

const features = [
  { icon: BarChart2, title: 'Deep Statistics', desc: 'Message counts, activity heatmaps, response times & emoji analytics' },
  { icon: Brain, title: 'AI Insights', desc: 'LangGraph agent extracts sentiment, topics & conversation patterns' },
  { icon: Zap, title: 'Instant Analysis', desc: 'Parse thousands of messages in seconds with FastAPI backend' },
  { icon: Lock, title: 'Private & Secure', desc: 'Chat data processed locally and never stored permanently' },
  { icon: TrendingUp, title: 'Trend Analysis', desc: 'Track how conversations evolve over days, weeks and months' },
  { icon: Heart, title: 'Sentiment Score', desc: 'Understand the emotional tone and health of your chats' },
  { icon: Clock, title: 'Response Times', desc: 'See who replies fastest and conversation flow patterns' },
]

export default function LandingPage({ onAnalysisComplete, user }) {
  const [file, setFile] = useState(null)
  const [status, setStatus] = useState('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) { setFile(acceptedFiles[0]); setStatus('idle'); setErrorMsg('') }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'text/plain': ['.txt'] }, maxFiles: 1, maxSize: 50 * 1024 * 1024,
  })

  const handleAnalyse = async () => {
    if (!file) return
    setStatus('uploading'); setErrorMsg('')
    const formData = new FormData()
    formData.append('file', file)
    try {
      const response = await axios.post('/api/analyse', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }, timeout: 120000,
      })
      onAnalysisComplete(response.data)
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to analyse chat. Please check the file format and try again.'
      setErrorMsg(msg); setStatus('error')
    }
  }

  return (
    <main className="flex-1 max-w-6xl mx-auto px-6 py-16 w-full">
      {/* Hero */}
      <div className="text-center mb-16">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
          <div className="inline-flex items-center gap-2 tag-red mb-6">
            <Sparkles className="w-3 h-3" />
            Powered by LangGraph & GPT-4
          </div>
          {user && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-gray-500 text-sm font-body mb-3">
              Welcome back, <span className="text-crimson-400 font-medium">{user.name}</span>
            </motion.p>
          )}
          <h1 className="font-display text-5xl sm:text-7xl font-light leading-[1.05] mb-6 text-balance">
            Every conversation
            <br />
            <em className="red-text not-italic font-semibold">tells a story</em>
          </h1>
          <p className="text-gray-400 font-body text-lg max-w-xl mx-auto leading-relaxed">
            Upload your WhatsApp chat export and let AI reveal the patterns, sentiment, and insights hidden within your conversations.
          </p>
        </motion.div>
      </div>

      {/* Upload Card */}
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }} className="max-w-2xl mx-auto mb-20">
        <div className="glass-card p-8 red-border">
          <div
            {...getRootProps()}
            className={`relative border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-300
              ${isDragActive ? 'border-crimson-500 bg-crimson-500/5 scale-[1.01]'
                : file ? 'border-green-600/40 bg-green-600/5'
                : 'border-white/10 hover:border-crimson-600/40 hover:bg-crimson-600/[0.02]'}`}
          >
            <input {...getInputProps()} />
            <AnimatePresence mode="wait">
              {file ? (
                <motion.div key="file" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-green-600/10 border border-green-600/30 flex items-center justify-center">
                      <FileText className="w-7 h-7 text-green-400" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-200 font-body">{file.name}</p>
                      <p className="text-sm text-gray-500 mt-0.5">{(file.size / 1024).toFixed(1)} KB · .txt</p>
                    </div>
                    <div className="flex items-center gap-1.5 tag-green">
                      <CheckCircle2 className="w-3 h-3" />File ready
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="flex flex-col items-center gap-4">
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300 ${isDragActive ? 'bg-crimson-600/15 border border-crimson-500/40' : 'bg-noir-600 border border-white/[0.08]'}`}>
                      <Upload className={`w-7 h-7 transition-colors ${isDragActive ? 'text-crimson-400' : 'text-gray-500'}`} />
                    </div>
                    <div>
                      <p className="font-body font-medium text-gray-300">{isDragActive ? 'Drop it here…' : 'Drop your WhatsApp export'}</p>
                      <p className="text-sm text-gray-600 mt-1">or <span className="text-crimson-500 underline underline-offset-2">browse files</span> — .txt only, up to 50 MB</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <details className="mt-4 group">
            <summary className="text-xs text-gray-600 cursor-pointer hover:text-gray-400 transition-colors list-none flex items-center gap-1.5">
              <ChevronRight className="w-3 h-3 group-open:rotate-90 transition-transform" />
              How to export WhatsApp chats
            </summary>
            <div className="mt-3 px-4 py-3 rounded-lg bg-noir-800 border border-white/[0.05] text-xs text-gray-500 space-y-1 font-body">
              <p><strong className="text-gray-400">iOS:</strong> Open chat → tap name → scroll down → Export Chat → Without Media</p>
              <p><strong className="text-gray-400">Android:</strong> Open chat → ⋮ menu → More → Export Chat → Without Media</p>
            </div>
          </details>

          <AnimatePresence>
            {status === 'error' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className="mt-4 flex items-start gap-2.5 px-4 py-3 rounded-xl bg-crimson-900/20 border border-crimson-700/30 text-crimson-400 text-sm font-body">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />{errorMsg}
              </motion.div>
            )}
          </AnimatePresence>

          <button onClick={handleAnalyse} disabled={!file || status === 'uploading'} className="btn-primary w-full mt-5 flex items-center justify-center gap-2.5 py-3.5">
            {status === 'uploading' ? (
              <><Loader2 className="w-4 h-4 animate-spin" />Analysing with AI…</>
            ) : (
              <><Sparkles className="w-4 h-4" />Analyse My Chat<ChevronRight className="w-4 h-4" /></>
            )}
          </button>
        </div>
      </motion.div>

      {/* Features */}
      <div className="section-divider mb-16" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {features.slice(0, 4).map((f, i) => (
          <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.08 }}
            className="glass-card p-5 hover:border-crimson-700/30 border border-transparent transition-all duration-300 group">
            <div className="w-10 h-10 rounded-xl bg-crimson-600/10 border border-crimson-700/20 flex items-center justify-center mb-4 group-hover:bg-crimson-600/20 transition-all">
              <f.icon className="w-5 h-5 text-crimson-400" />
            </div>
            <h3 className="font-display text-base font-semibold text-gray-200 mb-1">{f.title}</h3>
            <p className="text-xs text-gray-500 font-body leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </div>
      {/* Extra features row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
        {features.slice(4).map((f, i) => (
          <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 + i * 0.08 }}
            className="glass-card p-5 hover:border-crimson-700/30 border border-transparent transition-all duration-300 group">
            <div className="w-10 h-10 rounded-xl bg-crimson-600/10 border border-crimson-700/20 flex items-center justify-center mb-4 group-hover:bg-crimson-600/20 transition-all">
              <f.icon className="w-5 h-5 text-crimson-400" />
            </div>
            <h3 className="font-display text-base font-semibold text-gray-200 mb-1">{f.title}</h3>
            <p className="text-xs text-gray-500 font-body leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </main>
  )
}
