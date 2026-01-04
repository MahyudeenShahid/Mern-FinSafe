import React, { useState } from 'react'
import { motion } from 'framer-motion'

export default function AuthCard({ onSubmit, onAuthResult }:{ onSubmit: (data:any, mode:'login'|'signup')=>Promise<any>, onAuthResult?: (res:any)=>void }){
  const [mode, setMode] = useState<'login'|'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string| null>(null)
  const [showPwd, setShowPwd] = useState(false)

  async function submit(e?: React.FormEvent){
    e?.preventDefault();
    setError(null);
    if(!email || !password || (mode==='signup' && !name)){
      setError('Please fill required fields');
      return;
    }
    setLoading(true);
    try{
      const res = await onSubmit({ email, password, name }, mode);
      onAuthResult?.(res);
    }catch(err:any){ setError(String(err)) }
    finally{ setLoading(false) }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.32 }} className="max-w-md mx-auto card">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center text-white font-bold">FS</div>
        <div>
          <div className="text-lg font-semibold">FinSafe</div>
          <div className="text-xs text-slate-500">Secure personal finance assistant</div>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex gap-2 bg-slate-50 p-1 rounded-lg w-full">
          <motion.button whileTap={{ scale: 0.98 }} onClick={() => setMode('login')} className={`flex-1 py-2 rounded-md text-sm ${mode==='login' ? 'bg-white shadow' : 'text-slate-500'}`}>Login</motion.button>
          <motion.button whileTap={{ scale: 0.98 }} onClick={() => setMode('signup')} className={`flex-1 py-2 rounded-md text-sm ${mode==='signup' ? 'bg-white shadow' : 'text-slate-500'}`}>Sign up</motion.button>
        </div>

        <form onSubmit={submit} className="mt-4 space-y-3">
          {mode==='signup' && (
            <label className="flex flex-col text-sm">
              <span className="text-slate-600">Full name</span>
              <input className="mt-1 p-2 border rounded-md" value={name} onChange={e=>setName(e.target.value)} placeholder="Your full name" />
            </label>
          )}

          <label className="flex flex-col text-sm">
            <span className="text-slate-600">Email</span>
            <input className="mt-1 p-2 border rounded-md" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" />
          </label>

          <label className="flex flex-col text-sm relative">
            <span className="text-slate-600">Password</span>
            <div className="mt-1 relative">
              <input type={showPwd? 'text':'password'} className="w-full p-2 border rounded-md pr-10" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" />
              <button type="button" onClick={()=>setShowPwd(s=>!s)} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 text-sm">{showPwd? 'Hide':'Show'}</button>
            </div>
          </label>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="w-4 h-4" /> Remember me</label>
            <a className="text-sm text-sky-600 hover:underline" href="#forgot">Forgot?</a>
          </div>

          {error && <div className="text-sm text-red-600">{error}</div>}

          <div className="flex items-center gap-3">
            <motion.button whileTap={{ scale: 0.985 }} type="submit" className="ripple bg-sky-600 text-white px-4 py-2 rounded-md flex-1" disabled={loading}>{loading ? 'Please wait...' : (mode==='signup' ? 'Create account' : 'Sign in')}</motion.button>
            <motion.button whileTap={{ scale: 0.985 }} type="button" onClick={()=>{ setEmail('demo@user.com'); setPassword('password'); setName('Demo User'); }} className="px-3 py-2 rounded-md bg-slate-100 text-sm">Use demo</motion.button>
          </div>

          <div className="pt-2 text-center text-sm text-slate-500">Or continue with</div>
          <div className="flex gap-2 mt-2">
            <button className="flex-1 px-3 py-2 rounded-md bg-white border text-sm hover:shadow">Google</button>
            <button className="flex-1 px-3 py-2 rounded-md bg-white border text-sm hover:shadow">Apple</button>
          </div>
        </form>
      </div>
    </motion.div>
  )
}
