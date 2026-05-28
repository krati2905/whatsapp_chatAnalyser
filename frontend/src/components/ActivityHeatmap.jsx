import { motion } from 'framer-motion'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const HOURS = Array.from({ length: 24 }, (_, i) => i)

function getOpacity(val, max) {
  if (!val || !max) return 0
  const ratio = val / max
  if (ratio === 0) return 0
  if (ratio < 0.2) return 0.15
  if (ratio < 0.4) return 0.35
  if (ratio < 0.6) return 0.55
  if (ratio < 0.8) return 0.75
  return 1
}

export default function ActivityHeatmap({ heatmap }) {
  if (!heatmap) return null
  const max = Math.max(...Object.values(heatmap).flatMap(d => Object.values(d)))

  return (
    <div className="chart-container overflow-x-auto">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display text-xl font-semibold text-stone-200">Activity Heatmap</h3>
        <div className="flex items-center gap-2 text-xs text-stone-600 font-body">
          <span>Less</span>
          {[0.15, 0.35, 0.55, 0.75, 1].map(o => (
            <div key={o} className="w-3.5 h-3.5 rounded-sm" style={{ backgroundColor: `rgba(201,168,76,${o})` }} />
          ))}
          <span>More</span>
        </div>
      </div>
      <div className="min-w-[640px]">
        {/* Hour labels */}
        <div className="flex ml-10 mb-1 gap-0.5">
          {HOURS.map(h => (
            <div key={h} className="flex-1 text-center text-[10px] font-mono text-stone-700">
              {h % 6 === 0 ? h.toString().padStart(2, '0') : ''}
            </div>
          ))}
        </div>
        {/* Grid */}
        <div className="space-y-1">
          {DAYS.map((day, di) => (
            <div key={day} className="flex items-center gap-0.5">
              <span className="w-9 text-xs font-body text-stone-600 text-right pr-2">{day}</span>
              {HOURS.map(h => {
                const val = heatmap[di]?.[h] || 0
                const opacity = getOpacity(val, max)
                return (
                  <motion.div
                    key={h}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: (di * 24 + h) * 0.001 }}
                    title={`${day} ${h}:00 — ${val} messages`}
                    className="flex-1 aspect-square rounded-sm cursor-default"
                    style={{
                      backgroundColor: opacity > 0 ? `rgba(201,168,76,${opacity})` : 'rgba(255,255,255,0.03)',
                    }}
                  />
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
