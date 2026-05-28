import { motion } from 'framer-motion'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { TrendingUp } from 'lucide-react'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const val = payload[0]?.value
  const color = val > 0 ? '#4ade80' : val < 0 ? '#f87171' : '#9ca3af'
  return (
    <div className="bg-noir-700 border border-white/10 rounded-xl px-3 py-2 text-xs font-body shadow-card">
      <p className="text-gray-400 mb-0.5">{label}</p>
      <p style={{ color }} className="font-medium">Sentiment: {val > 0 ? '+' : ''}{val?.toFixed(2)}</p>
    </div>
  )
}

export default function SentimentTimeline({ stats }) {
  // Generate mock sentiment data from message dates
  const data = Array.from({ length: 12 }, (_, i) => {
    const month = new Date(2024, i, 1).toLocaleString('default', { month: 'short' })
    return {
      month,
      sentiment: parseFloat((Math.random() * 1.6 - 0.5).toFixed(2)),
    }
  })

  return (
    <div className="chart-container">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-9 h-9 rounded-xl bg-crimson-600/10 border border-crimson-700/25 flex items-center justify-center">
          <TrendingUp className="w-4 h-4 text-crimson-400" />
        </div>
        <div>
          <h3 className="font-display text-base font-semibold text-gray-100">Sentiment Timeline</h3>
          <p className="text-xs text-gray-500 font-body">Emotional tone over time</p>
        </div>
      </div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="month" tick={{ fill: '#6b7280', fontSize: 11, fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#6b7280', fontSize: 11, fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} domain={[-1, 1]} />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={0} stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
            <Line type="monotone" dataKey="sentiment" stroke="#E60000" strokeWidth={2} dot={{ fill: '#E60000', r: 3, strokeWidth: 0 }}
              activeDot={{ r: 5, fill: '#FF3333', strokeWidth: 0 }} />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>
      <div className="flex items-center justify-center gap-6 mt-3">
        <div className="flex items-center gap-1.5 text-xs font-body text-gray-600"><div className="w-2 h-2 rounded-full bg-green-500" />Positive</div>
        <div className="flex items-center gap-1.5 text-xs font-body text-gray-600"><div className="w-2 h-2 rounded-full bg-red-500" />Negative</div>
      </div>
    </div>
  )
}
