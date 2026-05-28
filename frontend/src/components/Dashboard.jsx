import { useState } from 'react'
import { motion } from 'framer-motion'
import OverviewCards from './OverviewCards'
import ActivityHeatmap from './ActivityHeatmap'
import TopSendersChart from './TopSendersChart'
import HourlyChart from './HourlyChart'
import EmojiChart from './EmojiChart'
import MediaStats from './MediaStats'
import AIInsights from './AIInsights'
import WordCloud from './WordCloud'
import SentimentTimeline from './SentimentTimeline'
import ResponseTimeChart from './ResponseTimeChart'
import ExportPanel from './ExportPanel'

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'activity', label: 'Activity' },
  { id: 'senders', label: 'Senders' },
  { id: 'insights', label: 'Deep Insights' },
  { id: 'ai', label: 'AI Chat' },
]

export default function Dashboard({ data }) {
  const [activeTab, setActiveTab] = useState('overview')

  if (!data) return null
  const { stats, ai_insights, session_id } = data

  return (
    <main className="max-w-7xl mx-auto px-6 py-10 w-full">
      {/* Page header */}
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <motion.h2 initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
            className="font-display text-4xl font-semibold text-gray-100">
            Chat Analysis
          </motion.h2>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
            className="text-gray-500 font-body text-sm mt-1">
            {stats.total_messages?.toLocaleString()} messages · {stats.total_participants} participants · {stats.date_range}
          </motion.p>
        </div>
        <div className="flex items-center gap-2">
          <span className="tag-red font-mono text-xs">#{session_id?.slice(0, 8)}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-noir-700 border border-white/[0.05] w-fit mb-8 overflow-x-auto">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`relative px-4 py-2 rounded-lg text-sm font-body font-medium transition-all duration-200 whitespace-nowrap
              ${activeTab === tab.id ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}>
            {activeTab === tab.id && (
              <motion.span layoutId="tab-bg" className="absolute inset-0 rounded-lg bg-crimson-700"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }} />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === 'overview' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <OverviewCards stats={stats} />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2"><TopSendersChart senders={stats.top_senders} /></div>
            <MediaStats stats={stats} />
          </div>
          <WordCloud words={stats.top_words} />
        </motion.div>
      )}

      {activeTab === 'activity' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <ActivityHeatmap heatmap={stats.activity_heatmap} />
          <HourlyChart hourly={stats.hourly_distribution} />
        </motion.div>
      )}

      {activeTab === 'senders' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <TopSendersChart senders={stats.top_senders} detailed />
          <EmojiChart emojis={stats.top_emojis} />
        </motion.div>
      )}

      {activeTab === 'insights' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <SentimentTimeline stats={stats} />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ResponseTimeChart senders={stats.top_senders} />
            <ExportPanel stats={stats} sessionId={session_id} />
          </div>
        </motion.div>
      )}

      {activeTab === 'ai' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <AIInsights insights={ai_insights} sessionId={session_id} stats={stats} />
        </motion.div>
      )}
    </main>
  )
}
