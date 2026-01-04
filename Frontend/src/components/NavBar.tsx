import React from 'react'
import { motion } from 'framer-motion'

export default function NavBar({ onToggleLanding }: { onToggleLanding?: () => void }) {
  return (
    <motion.header initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.36 }} className="w-full bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center font-bold">FS</div>
          <div>
            <div className="font-semibold">FinSafe</div>
            <div className="text-xs text-white/80">Personal finance assistant</div>
          </div>
        </div>

        <nav className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.97 }} className="px-3 py-1 rounded-md hover:bg-white/10 transition" onClick={onToggleLanding}>Home</motion.button>
          <motion.a whileTap={{ scale: 0.97 }} className="px-3 py-1 rounded-md hover:bg-white/10 transition" href="#features">Features</motion.a>
          <motion.a whileTap={{ scale: 0.97 }} className="px-3 py-1 rounded-md hover:bg-white/10 transition" href="#ai">AI</motion.a>
          <motion.button whileTap={{ scale: 0.96 }} className="ml-4 bg-white text-sky-700 px-3 py-1 rounded-md shadow-sm hover:scale-105 active:scale-95 transition transform">Get started</motion.button>
        </nav>
      </div>
    </motion.header>
  )
}
