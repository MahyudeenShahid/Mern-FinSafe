import React from 'react'

export default function Footer(){
  return (
    <footer className="w-full border-t bg-white/60 mt-12">
      <div className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between text-sm text-slate-600">
        <div>© {new Date().getFullYear()} FinSafe</div>
        <div className="flex items-center gap-4">
          <a className="hover:underline" href="#privacy">Privacy</a>
          <a className="hover:underline" href="#terms">Terms</a>
        </div>
      </div>
    </footer>
  )
}
