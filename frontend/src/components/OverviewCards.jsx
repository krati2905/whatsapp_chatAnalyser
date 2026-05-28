import { motion } from 'framer-motion'
import { MessageSquare, Users, Clock, TrendingUp, Image, Smile } from 'lucide-react'

const cards = (stats) => [
  {
    icon: MessageSquare, label: 'Total Messages',
    value: stats.total_messages?.toLocaleString(),
    sub: `${stats.avg_messages_per_day?.toFixed(0)} / day avg`,
    accent: 'gold',
  },
  {
    icon: Users, label: 'Participants',
    value: stats.total_participants,
    sub: `Most active: ${stats.most_active_user}`,
    accent: 'jade',
  },
  {
    icon: Clock, label: 'Peak Hour',
    value: `${stats.peak_hour}:00`,
    sub: `${stats.peak_day} most active day`,
    accent: 'gold',
  },
  {
    icon: TrendingUp, label: 'Avg Length',
    value: `${stats.avg_message_length?.toFixed(0)} chars`,
    sub: 'Per message average',
    accent: 'jade',
  },
  {
    icon: Image, label: 'Media Shared',
    value: stats.media_count?.toLocaleString(),
    sub: `${((stats.media_count / stats.total_messages) * 100).toFixed(1)}% of all messages`,
    accent: 'gold',
  },
  {
    icon: Smile, label: 'Emojis Used',
    value: stats.total_emojis?.toLocaleString(),
    sub: `${stats.unique_emojis} unique emojis`,
    accent: 'jade',
  },
]

export default function OverviewCards({ stats }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {cards(stats).map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className={`stat-card ${card.accent === 'jade' ? 'hover:border-green-500/40' : ''}`}
        >
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center
            ${card.accent === 'gold' ? 'bg-crimson-500/10 border border-crimson-500/20' : 'bg-green-500/10 border border-green-500/20'}`}
          >
            <card.icon className={`w-4 h-4 ${card.accent === 'gold' ? 'text-crimson-400' : 'text-green-400'}`} />
          </div>
          <div>
            <p className={`font-display text-2xl font-semibold
              ${card.accent === 'gold' ? 'text-gold-300' : 'text-green-300'}`}
            >
              {card.value ?? '—'}
            </p>
            <p className="text-xs font-body font-medium text-stone-400">{card.label}</p>
            <p className="text-xs font-body text-stone-600 mt-0.5 leading-tight">{card.sub}</p>
          </div>
        </motion.div>
      ))}
    </div>
  )
}
