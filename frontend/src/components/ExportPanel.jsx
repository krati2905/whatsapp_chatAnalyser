import { useState } from 'react'
import { motion } from 'framer-motion'
import { Download, FileText, Table, Share2, Check, Loader2 } from 'lucide-react'

function ExportBtn({ icon: Icon, label, desc, onClick, loading, done }) {
  return (
    <button onClick={onClick} disabled={loading || done}
      className="flex items-center gap-4 w-full p-4 rounded-xl border border-white/[0.06] bg-noir-700/50 hover:border-crimson-700/40 hover:bg-crimson-900/10 transition-all duration-200 group disabled:opacity-60">
      <div className="w-10 h-10 rounded-xl bg-crimson-600/10 border border-crimson-700/25 flex items-center justify-center shrink-0 group-hover:bg-crimson-600/20 transition-all">
        {loading ? <Loader2 className="w-4 h-4 text-crimson-400 animate-spin" /> : done ? <Check className="w-4 h-4 text-green-400" /> : <Icon className="w-4 h-4 text-crimson-400" />}
      </div>
      <div className="text-left">
        <p className="text-sm font-medium text-gray-200 font-body">{label}</p>
        <p className="text-xs text-gray-600 font-body">{desc}</p>
      </div>
    </button>
  )
}

export default function ExportPanel({ stats, sessionId }) {
  const [exporting, setExporting] = useState(null)
  const [done, setDone] = useState({})

  const doExport = async (type) => {
    setExporting(type)
    await new Promise(r => setTimeout(r, 1200))

    if (type === 'json') {
      const blob = new Blob([JSON.stringify(stats, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a'); a.href = url; a.download = `whatsinsight-${sessionId?.slice(0,8) || 'report'}.json`; a.click()
      URL.revokeObjectURL(url)
    } else if (type === 'csv') {
      const rows = [
        ['Metric', 'Value'],
        ['Total Messages', stats?.total_messages],
        ['Total Participants', stats?.total_participants],
        ['Date Range', stats?.date_range],
        ['Peak Hour', stats?.peak_hour],
        ['Peak Day', stats?.peak_day],
        ['Avg Messages/Day', stats?.avg_messages_per_day],
        ['Total Emojis', stats?.total_emojis],
        ['Media Count', stats?.media_count],
      ]
      const csv = rows.map(r => r.join(',')).join('\n')
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a'); a.href = url; a.download = `whatsinsight-stats.csv`; a.click()
      URL.revokeObjectURL(url)
    } else if (type === 'share') {
      const text = `📊 WhatsApp Chat Analysis\n${stats?.total_messages?.toLocaleString()} messages · ${stats?.total_participants} participants\nAnalyzed with WhatsInsight`
      if (navigator.share) { navigator.share({ title: 'WhatsInsight Report', text }) } else { navigator.clipboard.writeText(text) }
    }

    setExporting(null)
    setDone(d => ({ ...d, [type]: true }))
    setTimeout(() => setDone(d => ({ ...d, [type]: false })), 2500)
  }

  return (
    <div className="chart-container">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-9 h-9 rounded-xl bg-crimson-600/10 border border-crimson-700/25 flex items-center justify-center">
          <Download className="w-4 h-4 text-crimson-400" />
        </div>
        <div>
          <h3 className="font-display text-base font-semibold text-gray-100">Export Report</h3>
          <p className="text-xs text-gray-500 font-body">Download your analysis data</p>
        </div>
      </div>
      <div className="space-y-3">
        <ExportBtn icon={FileText} label="Export as JSON" desc="Full data with all metrics" onClick={() => doExport('json')} loading={exporting === 'json'} done={done.json} />
        <ExportBtn icon={Table} label="Export as CSV" desc="Summary stats in spreadsheet format" onClick={() => doExport('csv')} loading={exporting === 'csv'} done={done.csv} />
        <ExportBtn icon={Share2} label="Share Summary" desc="Copy shareable text to clipboard" onClick={() => doExport('share')} loading={exporting === 'share'} done={done.share} />
      </div>
    </div>
  )
}
