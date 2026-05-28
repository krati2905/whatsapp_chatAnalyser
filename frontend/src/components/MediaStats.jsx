import { motion } from 'framer-motion'
import { Image, Video, Music, FileText, Link } from 'lucide-react'

const mediaTypes = [
  { key: 'images', label: 'Images', icon: Image, color: '#E60000' },
  { key: 'videos', label: 'Videos', icon: Video, color: '#1A9472' },
  { key: 'audio', label: 'Audio', icon: Music, color: '#E8B344' },
  { key: 'documents', label: 'Docs', icon: FileText, color: '#52C9A3' },
  { key: 'links', label: 'Links', icon: Link, color: '#A8873A' },
]

export default function MediaStats({ stats }) {
  const breakdown = stats.media_breakdown || {}
  const total = Object.values(breakdown).reduce((s, v) => s + (v || 0), 0) || 1

  return (
    <div className="chart-container flex flex-col">
      <h3 className="font-display text-xl font-semibold text-stone-200 mb-6">Media Breakdown</h3>
      <div className="flex-1 space-y-4">
        {mediaTypes.map((m, i) => {
          const count = breakdown[m.key] || 0
          const pct = ((count / total) * 100).toFixed(1)
          return (
            <motion.div
              key={m.key}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
              className="flex items-center gap-3"
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${m.color}15`, border: `1px solid ${m.color}30` }}>
                <m.icon className="w-3.5 h-3.5" style={{ color: m.color }} />
              </div>
              <div className="flex-1">
                <div className="flex justify-between text-xs font-body mb-1">
                  <span className="text-stone-400">{m.label}</span>
                  <span className="font-mono text-stone-500">{count.toLocaleString()}</span>
                </div>
                <div className="h-1.5 rounded-full bg-noir-600 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ delay: i * 0.07 + 0.2, duration: 0.6, ease: 'easeOut' }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: m.color }}
                  />
                </div>
              </div>
              <span className="text-xs font-mono text-stone-600 w-10 text-right">{pct}%</span>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
