import React from 'react';

export default function Landing({ onEnter }: { onEnter: () => void }) {
  return (
    <div className="landing-root">
      <div className="hero">
        <div className="hero-content">
          <h1 className="hero-title">FinSafe — Your Friendly Finance Companion</h1>
          <p className="hero-sub">Track spending, set budgets, finish challenges, and get AI-powered advice — all in one beautiful place.</p>
          <div style={{ marginTop: 20 }}>
            <button className="cta" onClick={onEnter}>Get Started — It's Free</button>
          </div>
        </div>
        <div className="hero-visual">
          <svg viewBox="0 0 600 400" className="blobs" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="g1" x1="0" x2="1">
                <stop offset="0%" stopColor="#7c3aed" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
            <g transform="translate(50,50)">
              <ellipse className="blob blob-1" cx="150" cy="100" rx="140" ry="90" fill="url(#g1)" opacity="0.9" />
              <ellipse className="blob blob-2" cx="320" cy="200" rx="120" ry="70" fill="#06b6d4" opacity="0.7" />
              <ellipse className="blob blob-3" cx="420" cy="80" rx="90" ry="60" fill="#7c3aed" opacity="0.6" />
            </g>
          </svg>
        </div>
      </div>
      <div className="features">
        <div className="feature">
          <h3>Smart Insights</h3>
          <p>AI summaries and personalized budgets that actually help you save.</p>
        </div>
        <div className="feature">
          <h3>Gamified Goals</h3>
          <p>Earn XP and level up by completing meaningful financial habits.</p>
        </div>
        <div className="feature">
          <h3>Secure Keys</h3>
          <p>Bring your Gemini API key to power private AI interactions (stored locally in your account).</p>
        </div>
      </div>
    </div>
  );
}
