import { useState } from "react"
import { saveToken } from './api'
import Transactions from './components/Transactions'
import Budgets from './components/Budgets'
import Gamification from './components/Gamification'
import AdvisorAI from './components/AdvisorAI'
import BudgetBot from './components/BudgetBot'
import AIHub from './components/AIHub'
import Landing from './components/Landing'
import NavBar from './components/NavBar'
import Footer from './components/Footer'
import AuthCard from './components/AuthCard'
import { AnimatePresence, motion } from 'framer-motion'


function App() {
  async function signup(data: { email: string; password: string; name: string }) {
    const res = await fetch(`http://localhost:4000/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  }

  async function login(data: { email: string; password: string }) {
    const res = await fetch(`http://localhost:4000/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  }
  const [result, setResult] = useState<any>(null)

  async function submitAuth(data: { email: string; password: string; name?: string }, mode: 'login'|'signup'){
    setResult(null)
    try{
      if(mode === 'signup'){
        const res = await signup({ email: data.email, password: data.password, name: data.name || '' })
        return res
      }else{
        const res = await login({ email: data.email, password: data.password })
        return res
      }
    }catch(err){
      return { error: String(err) }
    }
  }

  const [authenticated, setAuthenticated] = useState(false)
  const [showLanding, setShowLanding] = useState(true)

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <NavBar onToggleLanding={() => setShowLanding(true)} />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <AnimatePresence mode="wait">
          {showLanding ? (
            <motion.div key="landing" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.28 }}>
              <Landing onEnter={() => setShowLanding(false)} />
            </motion.div>
          ) : null}

          {!showLanding && !authenticated ? (
            <motion.div key="auth" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.28 }}>
              <div className="mt-6 bg-white rounded-xl shadow p-6">
                <h1 className="text-2xl font-semibold mb-4">Mern-FinSafe — Demo Auth</h1>
                <AuthCard onSubmit={async (data, mode) => {
                  const res = await submitAuth(data, mode)
                  setResult(res)
                  if(res && res.token){ saveToken(res.token); setAuthenticated(true); }
                  return res
                }} onAuthResult={(res)=>{/*noop here - App handles result*/}} />
              </div>
            </motion.div>
          ) : null}

          {authenticated && (
            <motion.div key="app" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.28 }}>
              <div className="mt-6 bg-white rounded-xl shadow p-6">
                <div className="flex justify-end"><button className="px-3 py-1 rounded-md bg-slate-100" onClick={() => { localStorage.removeItem('auth_token'); setAuthenticated(false); }}>Logout</button></div>
                <div className="space-y-6">
                  <Transactions />
                  <Budgets />
                  <Gamification />
                  <AdvisorAI />
                  <BudgetBot />
                  <AIHub />
                </div>
                <div className="mt-6 bg-slate-50 p-3 rounded-md">
                  <pre className="text-xs text-slate-600 overflow-auto">{JSON.stringify(result, null, 2)}</pre>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  )
}

export default App