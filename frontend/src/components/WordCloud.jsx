import { motion } from 'framer-motion'

const SIZES = [
  'text-3xl font-semibold', 'text-2xl font-semibold', 'text-xl font-medium',
  'text-lg font-medium', 'text-base', 'text-sm', 'text-xs',
]
const COLORS = [
  'text-crimson-400', 'text-gold-300', 'text-jade-400', 'text-jade-300',
  'text-stone-300', 'text-stone-400', 'text-stone-500',
]

export default function WordCloud({ words }) {
  if (!words?.length) return null
  const max = words[0]?.count || 1

  return (
    <div className="chart-container">
      <h3 className="font-display text-xl font-semibold text-stone-200 mb-6">Most Used Words</h3>
      <div className="flex flex-wrap gap-x-4 gap-y-3 justify-center py-4">
        {words.slice(0, 50).map((w, i) => {
          const ratio = w.count / max
          const sizeIdx = Math.min(Math.floor((1 - ratio) * SIZES.length), SIZES.length - 1)
          const colorIdx = Math.min(sizeIdx, COLORS.length - 1)
          return (
            <motion.span
              key={w.word}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.015, type: 'spring', stiffness: 200 }}
              className={`font-display cursor-default hover:text-gold-300 transition-colors
                ${SIZES[sizeIdx]} ${COLORS[colorIdx]}`}
              title={`${w.word}: ${w.count} times`}
            >
              {w.word}
            </motion.span>
          )
        })}
      </div>
    </div>
  )
}
