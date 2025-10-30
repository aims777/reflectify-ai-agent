import React, { useMemo, useState } from 'react'

const MOODS = {
  happy: {
    emoji: '😊',
    reflection: "It’s wonderful to feel light today 🌞 Keep cherishing that joy.",
    advice: "Write down what made you smile today — it helps preserve positivity.",
    keywords: ['happy', 'joy', 'joyful', 'glad', 'grateful', 'excited', 'delighted']
  },
  sad: {
    emoji: '😢',
    reflection: "It’s okay to feel low sometimes 💙 Take care of your heart.",
    advice: "Try expressing what’s hurting you — sometimes writing it out helps.",
    keywords: ['sad', 'down', 'blue', 'upset', 'cry', 'hurting', 'lonely']
  },
  angry: {
    emoji: '😠',
    reflection: "Breathe it out 💨. Your feelings are valid.",
    advice: "Step away for a few minutes — calm first, then respond.",
    keywords: ['angry', 'mad', 'furious', 'irritated', 'annoyed', 'rage']
  },
  tired: {
    emoji: '😴',
    reflection: "Rest is also progress 🌿. Take a pause.",
    advice: "A short nap or walk might help reset your energy.",
    keywords: ['tired', 'sleepy', 'exhausted', 'fatigued', 'drained', 'worn out']
  },
  stressed: {
    emoji: '😣',
    reflection: "One step at a time 🤍 You’re doing your best.",
    advice: "Break your task into small steps — progress, not perfection.",
    keywords: ['stressed', 'anxious', 'overwhelmed', 'pressure', 'tense', 'worried']
  },
  calm: {
    emoji: '😌',
    reflection: "That’s beautiful 🌸 Stay grounded in your peace.",
    advice: "Keep practicing what brings you this calm — consistency matters.",
    keywords: ['calm', 'peaceful', 'relaxed', 'grounded', 'serene', 'content']
  }
}

const ALL_KEYWORDS = Object.entries(MOODS).flatMap(([mood, { keywords }]) => keywords.map(k => [k, mood]))

function detectMood(text) {
  const t = (text || '').toLowerCase()
  // First exact keyword matches
  for (const [kw, mood] of ALL_KEYWORDS) {
    if (t.includes(kw)) return mood
  }
  // Simple heuristic: count occurrences
  const counts = Object.keys(MOODS).reduce((acc, m) => (acc[m] = 0, acc), {})
  for (const [kw, mood] of ALL_KEYWORDS) {
    const re = new RegExp(kw.replace(/[-/\\^$*+?.()|[\]{}]/g, r => `\\${r}`), 'g')
    const matches = t.match(re)
    if (matches) counts[mood] += matches.length
  }
  const best = Object.entries(counts).sort((a,b)=>b[1]-a[1])[0]
  return best && best[1] > 0 ? best[0] : 'calm'
}

export default function App() {
  const [entry, setEntry] = useState('')
  const [result, setResult] = useState(null)
  const [showBreath, setShowBreath] = useState(false)
  const [fadeKey, setFadeKey] = useState(0)

  const canReflect = entry.trim().length > 0

  const onReflect = () => {
    const mood = detectMood(entry)
    const { emoji, reflection, advice } = MOODS[mood]
    setResult({ mood, emoji, reflection, advice })
    setShowBreath(true)
    setFadeKey(k => k + 1) // retrigger fade
  }

  const onReset = () => {
    setEntry('')
    setResult(null)
    setShowBreath(false)
    setFadeKey(k => k + 1)
  }

  const header = useMemo(() => (
    <header className="app-header">
      <h1>Reflectify 💭 — Write. Reflect. Heal.</h1>
    </header>
  ), [])

  return (
    <div className="app-root">
      <div className="bg-animation" aria-hidden="true" />
      <div className="container">
        {header}
        <main className="card">
          <label className="label" htmlFor="journal">Your journal</label>
          <textarea
            id="journal"
            className="textarea"
            placeholder="Write what’s on your mind..."
            value={entry}
            onChange={e => setEntry(e.target.value)}
            rows={8}
          />
          <div className="actions">
            <button className="btn primary" onClick={onReflect} disabled={!canReflect}>Reflect</button>
            <button className="btn" onClick={onReset} type="button">New Entry</button>
          </div>

          {result && (
            <section key={fadeKey} className="result fade-in" aria-live="polite">
              <div className="mood">
                <span className="emoji" role="img" aria-label={result.mood}>{result.emoji}</span>
                <span className="mood-name">{result.mood.charAt(0).toUpperCase() + result.mood.slice(1)}</span>
              </div>
              <p className="reflection">{result.reflection}</p>
              <p className="advice">{result.advice}</p>
              {showBreath && (
                <p className="breath">✨ Take a deep breath ✨</p>
              )}
            </section>
          )}
        </main>

        <footer className="footer">
          Built with AI assistance by Aiman Saba — Vibe Coding Sprint 2025.
        </footer>
      </div>
    </div>
  )
}
