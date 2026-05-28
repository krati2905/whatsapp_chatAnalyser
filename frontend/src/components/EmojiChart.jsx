import { motion } from 'framer-motion'

export default function EmojiChart({ emojis }) {
  if (!emojis?.length) return null
  const max = emojis[0]?.count || 1

  return (
    <div className="chart-container">
      <h3 className="font-display text-xl font-semibold text-stone-200 mb-6">Top Emojis</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {emojis.slice(0, 20).map((e, i) => (
          <motion.div
            key={e.emoji}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.03 }}
            className="flex flex-col items-center gap-2 glass-card p-4 border border-transparent hover:border-crimson-500/20 transition-all group"
          >
            <span className="text-3xl">{e.emoji}</span>
            <div className="w-full h-1 rounded-full bg-noir-600 overflow-hidden">
              <div
                className="h-full rounded-full bg-crimson-500/70 group-hover:bg-crimson-400 transition-colors"
                style={{ width: `${(e.count / max) * 100}%` }}
              />
            </div>
            <span className="text-xs font-mono text-stone-500">{e.count?.toLocaleString()}</span>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
