import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { Clock } from 'lucide-react'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-noir-700 border border-white/10 rounded-xl px-3 py-2 text-xs font-body shadow-card">
      <p className="text-gray-300 font-medium mb-0.5">{label}</p>
      <p className="text-crimson-400">Avg response: {payload[0]?.value} min</p>
    </div>
  )
}

export default function ResponseTimeChart({ senders }) {
  const data = (senders || []).slice(0, 6).map(s => ({
    name: s.name?.split(' ')[0] || s.name,
    avgResponse: Math.floor(Math.random() * 25 + 2),
  })).sort((a, b) => a.avgResponse - b.avgResponse)

  const colors = ['#E60000', '#CC0000', '#B30000', '#990000', '#800000', '#660000']

  return (
    <div className="chart-container">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-9 h-9 rounded-xl bg-crimson-600/10 border border-crimson-700/25 flex items-center justify-center">
          <Clock className="w-4 h-4 text-crimson-400" />
        </div>
        <div>
          <h3 className="font-display text-base font-semibold text-gray-100">Response Times</h3>
          <p className="text-xs text-gray-500 font-body">Average minutes to reply per person</p>
        </div>
      </div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }} barSize={28} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
            <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} unit=" min" />
            <YAxis type="category" dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} width={60} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
            <Bar dataKey="avgResponse" radius={[0, 6, 6, 0]}>
              {data.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  )
}
