import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Brain, Send, Sparkles, User, Loader2, ChevronRight } from 'lucide-react'
import axios from 'axios'

const SUGGESTED = [
  'Who sends the most voice notes?',
  'What are the most discussed topics?',
  'What is the overall sentiment of this chat?',
  'Who usually starts conversations?',
  'What time of day are people most active?',
  'Are there any recurring inside jokes or phrases?',
]

function Message({ msg }) {
  const isAI = msg.role === 'assistant'
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-3 ${isAI ? '' : 'flex-row-reverse'}`}
    >
      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5
        ${isAI ? 'bg-crimson-500/10 border border-crimson-500/25' : 'bg-noir-600 border border-white/[0.08]'}`}
      >
        {isAI
          ? <Brain className="w-4 h-4 text-crimson-400" />
          : <User className="w-4 h-4 text-stone-400" />}
      </div>
      <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm font-body leading-relaxed
        ${isAI
          ? 'bg-noir-700 border border-white/[0.06] text-stone-200 rounded-tl-sm'
          : 'bg-crimson-500/10 border border-crimson-500/20 text-gold-100 rounded-tr-sm'}`}
      >
        {msg.content}
      </div>
    </motion.div>
  )
}

export default function AIInsights({ insights, sessionId, stats }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hello! I've analysed your chat with ${stats?.total_messages?.toLocaleString()} messages across ${stats?.total_participants} participants. Ask me anything about your conversation — sentiment, patterns, who's the chattiest, or anything else you're curious about.`,
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text) => {
    const q = text || input.trim()
    if (!q || loading) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: q }])
    setLoading(true)

    try {
      const res = await axios.post('/api/chat', {
        session_id: sessionId,
        message: q,
        history: messages,
      })
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.response }])
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, I couldn\'t process that. Please try again.',
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* AI Summary Cards */}
      <div className="space-y-4">
        <h3 className="font-display text-xl font-semibold text-stone-200">Auto Insights</h3>
        {insights?.map((ins, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className="glass-card p-4 border border-crimson-500/15 hover:border-crimson-500/30 transition-all"
          >
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-crimson-500/10 flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="w-3.5 h-3.5 text-crimson-400" />
              </div>
              <div>
                <p className="text-xs font-body font-semibold text-crimson-400 uppercase tracking-widest mb-1">{ins.category}</p>
                <p className="text-sm font-body text-stone-300 leading-relaxed">{ins.content}</p>
              </div>
            </div>
          </motion.div>
        ))}

        {/* Suggested questions */}
        <div className="mt-6">
          <p className="text-xs text-stone-600 font-body mb-3 uppercase tracking-widest">Try asking</p>
          <div className="space-y-1.5">
            {SUGGESTED.map((s) => (
              <button
                key={s}
                onClick={() => sendMessage(s)}
                disabled={loading}
                className="w-full text-left text-xs font-body text-stone-400 hover:text-crimson-400
                           flex items-center gap-2 py-1.5 px-2 rounded-lg hover:bg-crimson-500/5
                           transition-all group disabled:opacity-40"
              >
                <ChevronRight className="w-3 h-3 text-stone-700 group-hover:text-crimson-500 shrink-0" />
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chat interface */}
      <div className="lg:col-span-2 glass-card border border-white/[0.06] flex flex-col" style={{ height: '600px' }}>
        {/* Chat header */}
        <div className="px-5 py-4 border-b border-white/[0.06] flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-crimson-500/10 border border-crimson-500/25 flex items-center justify-center">
            <Brain className="w-4 h-4 text-crimson-400" />
          </div>
          <div>
            <p className="text-sm font-body font-medium text-stone-200">LangGraph AI Agent</p>
            <p className="text-xs text-stone-600">Trained on your chat history</p>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-green-400 font-body">Online</span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg, i) => (
            <Message key={i} msg={msg} />
          ))}
          <AnimatePresence>
            {loading && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex gap-3"
              >
                <div className="w-8 h-8 rounded-full bg-crimson-500/10 border border-crimson-500/25 flex items-center justify-center">
                  <Brain className="w-4 h-4 text-crimson-400" />
                </div>
                <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-noir-700 border border-white/[0.06]">
                  <Loader2 className="w-4 h-4 text-crimson-400 animate-spin" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-white/[0.06]">
          <div className="flex gap-3">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="Ask anything about your chat…"
              disabled={loading}
              className="input-field flex-1"
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
              className="btn-primary px-4 py-2.5 flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
