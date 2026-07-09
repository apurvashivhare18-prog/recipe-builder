import React, { useState, useRef } from 'react'

export function ProgressBar({ step, total }) {
  return (
    <div className="progress">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i <= step ? 'done' : ''} />
      ))}
    </div>
  )
}

export function StepCard({ kicker, title, sub, children }) {
  return (
    <div className="step-card">
      <p className="step-kicker">{kicker}</p>
      <h2 className="step-title">{title}</h2>
      {sub && <p className="step-sub">{sub}</p>}
      {children}
    </div>
  )
}

export function OptionGrid({ options, value, onSelect }) {
  return (
    <div className="option-grid">
      {options.map(o => (
        <button
          key={String(o.id)}
          className={'option-card' + (value === o.id ? ' selected' : '')}
          onClick={() => onSelect(o.id)}
        >
          <span className="icon">{o.icon}</span>
          <span className="label">{o.label}</span>
          {o.hint && <div className="hint">{o.hint}</div>}
        </button>
      ))}
    </div>
  )
}

export function ChipGroup({ options, selected, onToggle, single = false }) {
  return (
    <div className="chip-grid">
      {options.map(o => {
        const isOn = single ? selected === o.id : selected.includes(o.id)
        return (
          <button
            key={o.id}
            className={'chip' + (isOn ? ' selected' : '')}
            onClick={() => onToggle(o.id)}
          >
            {o.icon && <span className="emoji">{o.icon}</span>}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export function IngredientInput({ allIngredients, picked, onChange }) {
  const [text, setText] = useState('')
  const inputRef = useRef(null)

  const q = text.trim().toLowerCase()
  const suggestions = q.length >= 2
    ? allIngredients.filter(i => i.includes(q) && !picked.includes(i)).slice(0, 8)
    : []

  const add = item => {
    const clean = item.trim().toLowerCase()
    if (clean && !picked.includes(clean)) onChange([...picked, clean])
    setText('')
    inputRef.current?.focus()
  }

  return (
    <div>
      <div className="ing-input-wrap">
        <input
          ref={inputRef}
          className="ing-input"
          value={text}
          placeholder="Type an ingredient, e.g. moong dal…"
          onChange={e => setText(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && text.trim()) add(suggestions[0] ?? text)
          }}
        />
        {suggestions.length > 0 && (
          <div className="suggestions">
            {suggestions.map(s => (
              <button key={s} onClick={() => add(s)}>{s}</button>
            ))}
          </div>
        )}
      </div>
      <div className="picked-list">
        {picked.map(p => (
          <span key={p} className="picked">
            {p}
            <button aria-label={`remove ${p}`} onClick={() => onChange(picked.filter(x => x !== p))}>×</button>
          </span>
        ))}
      </div>
    </div>
  )
}

export function ServingsStepper({ value, onChange }) {
  return (
    <>
      <div className="stepper">
        <button disabled={value <= 1} onClick={() => onChange(value - 1)}>−</button>
        <span className="count">{value}</span>
        <button disabled={value >= 12} onClick={() => onChange(value + 1)}>+</button>
      </div>
      <p className="stepper-caption">{value === 1 ? 'Just for you' : `Feeding ${value} people`}</p>
    </>
  )
}
