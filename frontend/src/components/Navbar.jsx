import { motion } from 'framer-motion'
import { MessageSquare, RotateCcw, LogOut, User } from 'lucide-react'

export default function Navbar({ onReset, showReset, user, onLogout }) {
  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-50 bg-noir-900/80 backdrop-blur-xl border-b border-white/[0.05]"
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-crimson-700 to-crimson-900 border border-crimson-600/40 flex items-center justify-center shadow-red-sm">
              <MessageSquare className="w-4 h-4 text-white" />
            </div>
            <div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-crimson-500 border border-noir-900" />
          </div>
          <span className="font-display text-lg font-semibold text-white">WhatsInsight</span>
          <span className="tag-red hidden sm:inline-flex">AI</span>
        </div>

        {/* Right */}
        <div className="flex items-center gap-3">
          {showReset && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={onReset}
              className="btn-ghost flex items-center gap-2 py-2 text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              New Analysis
            </motion.button>
          )}
          {user && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-noir-700 border border-white/[0.06]">
                <User className="w-3.5 h-3.5 text-crimson-400" />
                <span className="text-xs font-body text-gray-300 max-w-[100px] truncate">{user.name}</span>
              </div>
              <button onClick={onLogout} className="p-2 rounded-lg text-gray-600 hover:text-crimson-400 hover:bg-crimson-900/20 transition-all duration-200" title="Sign out">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.nav>
  )
}
