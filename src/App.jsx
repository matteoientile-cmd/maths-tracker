import { useState, useEffect, useCallback } from 'react'
import { supabase } from './supabase'
import { CHAPTERS, TOTAL_EXERCISES, exoId } from './data'

// ─── mini components ──────────────────────────────────────────────────────────

function ProgressRing({ pct, size = 80, stroke = 7, color }) {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const offset = circ * (1 - pct / 100)
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#F3F4F6" strokeWidth={stroke} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.6s ease' }}
      />
    </svg>
  )
}

function Bar({ pct, color }) {
  return (
    <div style={{ height: 6, borderRadius: 99, background: '#F3F4F6', overflow: 'hidden', flex: 1 }}>
      <div style={{
        height: '100%', borderRadius: 99,
        background: color,
        width: `${pct}%`,
        transition: 'width 0.5s ease'
      }} />
    </div>
  )
}

// ─── Chapter Panel ────────────────────────────────────────────────────────────

function ChapterPanel({ chapter, doneSet, onToggle, onToggleAll }) {
  const [open, setOpen] = useState(false)
  const done = Array.from({ length: chapter.total }, (_, i) => i + 1)
    .filter(n => doneSet.has(exoId(chapter.id, n))).length
  const pct = chapter.total ? Math.round((done / chapter.total) * 100) : 0
  const allDone = done === chapter.total

  return (
    <div style={{
      border: '1px solid #E5E7EB', borderRadius: 14,
      overflow: 'hidden', marginBottom: 10,
      boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
    }}>
      {/* Header */}
      <div
        onClick={() => setOpen(o => !o)}
        style={{
          display: 'flex', alignItems: 'center', gap: 14,
          padding: '14px 18px', cursor: 'pointer',
          background: open ? '#FAFAFA' : '#fff',
          transition: 'background 0.15s'
        }}
      >
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: chapter.light, color: chapter.color,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 700, fontSize: 13, flexShrink: 0
        }}>{chapter.id}</div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: 14, color: '#111', marginBottom: 5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {chapter.title}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Bar pct={pct} color={chapter.color} />
            <span style={{ fontSize: 12, color: '#6B7280', whiteSpace: 'nowrap' }}>{done}/{chapter.total}</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <span style={{
            fontSize: 13, fontWeight: 700,
            color: allDone ? '#059669' : chapter.color
          }}>{pct}%</span>
          <span style={{ color: '#9CA3AF', fontSize: 18, transition: 'transform 0.2s', display: 'inline-block', transform: open ? 'rotate(90deg)' : 'rotate(0deg)' }}>›</span>
        </div>
      </div>

      {/* Exercises Grid */}
      {open && (
        <div style={{ borderTop: '1px solid #F3F4F6', background: '#FAFAFA', padding: '12px 18px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginBottom: 12 }}>
            <button onClick={() => onToggleAll(chapter.id, true)}
              style={{ fontSize: 12, padding: '4px 10px', borderRadius: 6, border: '1px solid #D1FAE5', background: '#D1FAE5', color: '#065F46', cursor: 'pointer', fontWeight: 500 }}>
              ✓ Tout cocher
            </button>
            <button onClick={() => onToggleAll(chapter.id, false)}
              style={{ fontSize: 12, padding: '4px 10px', borderRadius: 6, border: '1px solid #FEE2E2', background: '#FEE2E2', color: '#991B1B', cursor: 'pointer', fontWeight: 500 }}>
              ✕ Tout décocher
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(46px, 1fr))', gap: 6 }}>
            {Array.from({ length: chapter.total }, (_, i) => {
              const num = i + 1
              const id = exoId(chapter.id, num)
              const done = doneSet.has(id)
              return (
                <button
                  key={num}
                  onClick={() => onToggle(id)}
                  title={`Exercice ${num}`}
                  style={{
                    height: 40, borderRadius: 8, border: 'none',
                    background: done ? chapter.color : '#F3F4F6',
                    color: done ? '#fff' : '#374151',
                    fontWeight: done ? 700 : 400,
                    fontSize: 13, cursor: 'pointer',
                    transition: 'all 0.15s',
                    transform: done ? 'scale(1.05)' : 'scale(1)',
                  }}
                >
                  {num}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [doneSet, setDoneSet] = useState(new Set())
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Load progress from Supabase
  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from('progress')
        .select('exercise_id')
        .eq('done', true)
      if (!error && data) {
        setDoneSet(new Set(data.map(r => r.exercise_id)))
      }
      setLoading(false)
    }
    load()
  }, [])

  const toggle = useCallback(async (id) => {
    setSaving(true)
    const isDone = doneSet.has(id)

    setDoneSet(prev => {
      const next = new Set(prev)
      isDone ? next.delete(id) : next.add(id)
      return next
    })

    if (isDone) {
      await supabase.from('progress').update({ done: false, done_at: null }).eq('exercise_id', id)
    } else {
      await supabase.from('progress').upsert({ exercise_id: id, done: true, done_at: new Date().toISOString() }, { onConflict: 'exercise_id' })
    }
    setSaving(false)
  }, [doneSet])

  const toggleAll = useCallback(async (chapterId, value) => {
    setSaving(true)
    const chapter = CHAPTERS.find(c => c.id === chapterId)
    const ids = Array.from({ length: chapter.total }, (_, i) => exoId(chapterId, i + 1))

    setDoneSet(prev => {
      const next = new Set(prev)
      ids.forEach(id => value ? next.add(id) : next.delete(id))
      return next
    })

    if (value) {
      const rows = ids.map(id => ({ exercise_id: id, done: true, done_at: new Date().toISOString() }))
      await supabase.from('progress').upsert(rows, { onConflict: 'exercise_id' })
    } else {
      await supabase.from('progress').update({ done: false, done_at: null }).in('exercise_id', ids)
    }
    setSaving(false)
  }, [])

  const totalDone = doneSet.size
  const globalPct = Math.round((totalDone / TOTAL_EXERCISES) * 100)

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>📐</div>
        <div style={{ color: '#6B7280' }}>Chargement de ta progression…</div>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: '#F9FAFB', fontFamily: 'Inter, sans-serif', padding: '0 0 60px' }}>
      {/* Header */}
      <div style={{ background: '#fff', borderBottom: '1px solid #E5E7EB', padding: '20px 24px', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 720, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6 }}>
              <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#111' }}>Maths Expertes</h1>
              <span style={{ fontSize: 13, color: '#6B7280' }}>Barbazo TLE</span>
              {saving && <span style={{ fontSize: 11, color: '#9CA3AF' }}>Sauvegarde…</span>}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ flex: 1, height: 8, borderRadius: 99, background: '#F3F4F6', overflow: 'hidden' }}>
                <div style={{ height: '100%', borderRadius: 99, background: 'linear-gradient(90deg, #7C3AED, #2563EB)', width: `${globalPct}%`, transition: 'width 0.6s ease' }} />
              </div>
              <span style={{ fontSize: 14, fontWeight: 600, color: '#111', whiteSpace: 'nowrap' }}>{globalPct}%</span>
            </div>
          </div>
          <div style={{ textAlign: 'center', flexShrink: 0 }}>
            <ProgressRing pct={globalPct} size={64} stroke={6} color="#7C3AED" />
            <div style={{ fontSize: 11, color: '#6B7280', marginTop: 2 }}>{totalDone}/{TOTAL_EXERCISES}</div>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ maxWidth: 720, margin: '20px auto 16px', padding: '0 16px', display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
        {[
          { label: 'Exercices faits', value: totalDone, color: '#059669', bg: '#D1FAE5' },
          { label: 'Restants', value: TOTAL_EXERCISES - totalDone, color: '#DC2626', bg: '#FEE2E2' },
          { label: 'Chapitres', value: `${CHAPTERS.filter(c => Array.from({ length: c.total }, (_, i) => exoId(c.id, i+1)).every(id => doneSet.has(id))).length}/${CHAPTERS.length}`, color: '#7C3AED', bg: '#EDE9FE' },
        ].map(s => (
          <div key={s.label} style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12, padding: '12px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 11, color: '#6B7280', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Chapters */}
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '0 16px' }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#9CA3AF', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 10 }}>
          Chapitres
        </div>
        {CHAPTERS.map(ch => (
          <ChapterPanel
            key={ch.id}
            chapter={ch}
            doneSet={doneSet}
            onToggle={toggle}
            onToggleAll={toggleAll}
          />
        ))}
      </div>
    </div>
  )
}
