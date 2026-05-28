import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import LandingPage from './components/LandingPage'
import Dashboard from './components/Dashboard'
import Navbar from './components/Navbar'
import LoginPage from './components/LoginPage'
import RegisterPage from './components/RegisterPage'

export default function App() {
  const [analysisData, setAnalysisData] = useState(null)
  const [view, setView] = useState('login') // 'login' | 'register' | 'landing' | 'dashboard'
  const [user, setUser] = useState(null)

  const handleLogin = (userData) => {
    setUser(userData)
    setView('landing')
  }

  const handleRegister = (userData) => {
    setUser(userData)
    setView('landing')
  }

  const handleLogout = () => {
    setUser(null)
    setAnalysisData(null)
    setView('login')
  }

  const handleAnalysisComplete = (data) => {
    setAnalysisData(data)
    setView('dashboard')
  }

  const handleReset = () => {
    setAnalysisData(null)
    setView('landing')
  }

  const isAuth = view === 'login' || view === 'register'

  return (
    <div className="min-h-screen flex flex-col">
      {!isAuth && <Navbar onReset={handleReset} showReset={view === 'dashboard'} user={user} onLogout={handleLogout} />}

      <AnimatePresence mode="wait">
        {view === 'login' && (
          <motion.div key="login" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <LoginPage onLogin={handleLogin} onGoRegister={() => setView('register')} />
          </motion.div>
        )}

        {view === 'register' && (
          <motion.div key="register" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <RegisterPage onRegister={handleRegister} onGoLogin={() => setView('login')} />
          </motion.div>
        )}

        {view === 'landing' && (
          <motion.div key="landing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
            <LandingPage onAnalysisComplete={handleAnalysisComplete} user={user} />
          </motion.div>
        )}

        {view === 'dashboard' && (
          <motion.div key="dashboard" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            <Dashboard data={analysisData} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
