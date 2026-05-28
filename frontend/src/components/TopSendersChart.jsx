import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const COLORS = [
  '#E60000', '#E8B344', '#F5DFA0', '#1A9472', '#2DAF88', '#52C9A3',
  '#8FE0C5', '#A8873A', '#87692C', '#12785C'
]

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card px-4 py-2.5 border border-crimson-500/20 text-sm font-body">
      <p className="text-stone-300 font-medium">{payload[0].payload.name}</p>
      <p className="text-crimson-400">{payload[0].value?.toLocaleString()} messages</p>
    </div>
  )
}

export default function TopSendersChart({ senders, detailed }) {
  if (!senders?.length) return null
  const data = senders.slice(0, detailed ? 10 : 5)
  const total = senders.reduce((s, x) => s + x.count, 0)

  return (
    <div className="chart-container">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display text-xl font-semibold text-stone-200">Top Senders</h3>
        <span className="tag">{senders.length} participants</span>
      </div>

      <ResponsiveContainer width="100%" height={detailed ? 320 : 240}>
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 16, top: 0, bottom: 0 }}>
          <XAxis type="number" hide />
          <YAxis
            type="category" dataKey="name" width={120}
            tick={{ fill: '#8A8AA0', fontSize: 12, fontFamily: 'DM Sans' }}
            axisLine={false} tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(201,168,76,0.05)' }} />
          <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={28}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.85} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {detailed && (
        <div className="mt-6 space-y-2">
          {data.map((s, i) => (
            <motion.div
              key={s.name}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className="flex items-center justify-between py-2 border-b border-white/[0.04] last:border-0"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="text-sm font-body text-stone-300">{s.name}</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-32 h-1.5 rounded-full bg-noir-600 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${(s.count / total) * 100}%`, backgroundColor: COLORS[i % COLORS.length] }}
                  />
                </div>
                <span className="text-xs font-mono text-stone-500 w-16 text-right">{s.count?.toLocaleString()}</span>
                <span className="text-xs text-stone-600 w-12 text-right">{((s.count / total) * 100).toFixed(1)}%</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
