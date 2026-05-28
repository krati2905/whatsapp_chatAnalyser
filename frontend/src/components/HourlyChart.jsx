import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card px-4 py-2.5 border border-crimson-500/20 text-sm font-body">
      <p className="text-stone-400">{label}:00 hrs</p>
      <p className="text-crimson-400 font-medium">{payload[0].value?.toLocaleString()} messages</p>
    </div>
  )
}

export default function HourlyChart({ hourly }) {
  if (!hourly?.length) return null
  const data = hourly.map((v, i) => ({ hour: i, count: v, label: i.toString().padStart(2, '0') }))

  return (
    <div className="chart-container">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display text-xl font-semibold text-stone-200">Messages by Hour</h3>
        <span className="tag">24-hour distribution</span>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top: 4, right: 0, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#E60000" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#E60000" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
          <XAxis
            dataKey="label" tick={{ fill: '#8A8AA0', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={{ stroke: 'rgba(255,255,255,0.06)' }} tickLine={false}
          />
          <YAxis hide />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(201,168,76,0.2)', strokeWidth: 1 }} />
          <Area
            type="monotone" dataKey="count" stroke="#E60000" strokeWidth={2}
            fill="url(#goldGrad)" dot={false} activeDot={{ r: 4, fill: '#E60000', stroke: '#0A0A0F', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
