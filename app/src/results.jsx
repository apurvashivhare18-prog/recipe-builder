import React, { useState } from 'react'
import { scaleQuantity, formatQuantity } from './matcher.js'
import { CUISINES, MEAL_TIMES } from './flowConfig.js'

const CUISINE_ART = {
  indian: { emoji: '🍛', bg: 'linear-gradient(135deg, #f7ece6, #f3ddc9)' },
  mexican: { emoji: '🌮', bg: 'linear-gradient(135deg, #f9efe0, #f4e2c8)' },
  european: { emoji: '🥗', bg: 'linear-gradient(135deg, #eef2ec, #dde8da)' },
  japanese: { emoji: '🍣', bg: 'linear-gradient(135deg, #fdeeee, #f7dcdc)' },
  thai: { emoji: '🍜', bg: 'linear-gradient(135deg, #eff3e6, #e2ecd2)' }
}

const cap = s => s.charAt(0).toUpperCase() + s.slice(1)

export function ResultsScreen({ match, input, page = 0, onMore, usage, limit, onSelect, onEdit, onRestart }) {
  const { results, relaxed } = match
  const PER_PAGE = 3
  const start = (page * PER_PAGE) % Math.max(results.length, 1)
  const visible = results.slice(start, start + PER_PAGE)
  const hasMore = results.length > PER_PAGE

  return (
    <>
      <div className="step-card">
        <p className="step-kicker">Your matches</p>
        <h2 className="step-title">
          {visible.length ? `Top ${visible.length} recipe${visible.length > 1 ? 's' : ''} for you` : 'No safe match found'}
        </h2>
        {relaxed && visible.length > 0 && (
          <p className="step-sub">
            Nothing fit every filter, so we looked {relaxed === 'mealTime' ? 'beyond that meal time' : 'across all cuisines'} —
            your diet and allergy needs were never relaxed.
          </p>
        )}
        {!visible.length && (
          <p className="step-sub">
            Your dietary and allergy filters excluded everything — we never compromise on those.
            Try removing an ingredient or loosening a preference.
          </p>
        )}

        {visible.map((r, i) => (
          <ResultCard key={r.recipe.id} rank={start + i + 1} result={r} hasIngredients={input.ingredients.length > 0} onClick={() => onSelect(r)} />
        ))}

        {hasMore && (
          <button className="btn btn-ghost more-btn" onClick={onMore}>
            ↻ Show different matches
          </button>
        )}
        {usage && (
          <p className="usage-note">{usage.count} of {limit} free searches used today</p>
        )}
      </div>

      <div className="nav-row">
        <button className="btn btn-ghost" onClick={onEdit}>← Edit answers</button>
        <button className="btn btn-ghost" onClick={onRestart}>Start over</button>
      </div>
    </>
  )
}

function DishImage({ recipe, className, children }) {
  const [broken, setBroken] = useState(false)
  const art = CUISINE_ART[recipe.cuisine]
  if (!recipe.image.url || broken) {
    return <div className={className} style={{ background: art.bg }}>{children ?? <span>{art.emoji}</span>}</div>
  }
  return (
    <div className={className} style={{ background: art.bg }}>
      <img src={recipe.image.url} alt={recipe.image.alt} loading="lazy" onError={() => setBroken(true)} />
      {children}
    </div>
  )
}

function ResultCard({ rank, result, hasIngredients, onClick }) {
  const { recipe, score, ingredients } = result
  const art = CUISINE_ART[recipe.cuisine]
  const total = recipe.prepTimeMinutes + recipe.cookTimeMinutes

  return (
    <button className="result-card" onClick={onClick}>
      <DishImage recipe={recipe} className="result-thumb">
        <em className="rank">#{rank}</em>
      </DishImage>
      <div className="result-body">
        <h3>{recipe.name}</h3>
        <div className="result-meta">
          <span>⏱ {total} min</span>
          <span>{cap(recipe.complexity)}</span>
          <span>{recipe.nutritionPerServing.calories} kcal</span>
          <span>{recipe.nutritionPerServing.proteinG}g protein</span>
        </div>
        <div className="score-bar"><i style={{ width: `${Math.round(score * 100)}%` }} /></div>
        {hasIngredients && (
          <p className="missing-note">
            {ingredients.missing.length === 0
              ? '✓ You have everything you need'
              : `Missing ${ingredients.missing.length}: ${ingredients.missing.slice(0, 3).join(', ')}${ingredients.missing.length > 3 ? '…' : ''}`}
          </p>
        )}
      </div>
    </button>
  )
}

export function RecipeDetail({ result, servings, onBack, saved = false, onToggleSave }) {
  const { recipe, ingredients } = result
  const art = CUISINE_ART[recipe.cuisine]
  const n = recipe.nutritionPerServing
  const [checked, setChecked] = useState([])

  const toggleStep = i =>
    setChecked(c => (c.includes(i) ? c.filter(x => x !== i) : [...c, i]))

  return (
    <>
      <DishImage recipe={recipe} className="detail-hero">
        {!recipe.image.url && <span className="hero-emoji">{art.emoji}</span>}
        {recipe.image.credit && <p className="img-credit">{recipe.image.credit}</p>}
      </DishImage>

      <div className="step-card">
        <p className="step-kicker">{CUISINES.find(c => c.id === recipe.cuisine)?.label} · {recipe.mealTimes.map(m => MEAL_TIMES.find(x => x.id === m)?.label).join(' / ')}</p>
        <h2 className="step-title">{recipe.name}</h2>

        <div className="time-row">
          <div><b>{recipe.prepTimeMinutes}m</b><span>prep</span></div>
          <div><b>{recipe.cookTimeMinutes}m</b><span>cook</span></div>
          <div><b>{recipe.prepTimeMinutes + recipe.cookTimeMinutes}m</b><span>total</span></div>
          <div><b>{servings}</b><span>servings</span></div>
          <div><b>{cap(recipe.complexity)}</b><span>level</span></div>
        </div>

        <p className="mini-label">Ingredients {servings !== recipe.servingsBase && <em className="scaled-tag">scaled to {servings} servings</em>}</p>
        <ul className="ing-list">
          {recipe.ingredients.map((ing, i) => {
            const have = ingredients.have.includes(ing.item)
            const qty = formatQuantity(scaleQuantity(ing.quantity, recipe.servingsBase, servings))
            return (
              <li key={i} className={have ? 'have' : ''}>
                <span className="qty">{qty} {ing.unit !== 'to-taste' ? ing.unit : ''}</span>
                <span>
                  {ing.item}{ing.note ? ` — ${ing.note}` : ''}{ing.optional ? ' (optional)' : ''}
                  {have && ' ✓'}
                </span>
              </li>
            )
          })}
        </ul>

        <p className="mini-label">Steps</p>
        <ol className="step-list">
          {recipe.steps.map((s, i) => (
            <li key={i} className={checked.includes(i) ? 'done' : ''} onClick={() => toggleStep(i)}>
              <span className="step-num">{i + 1}</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>

        <p className="mini-label">Nutrition per serving</p>
        <NutritionPanel n={n} />

        <div className="phase-note">
          Nutrition values are estimates computed for the base recipe.
        </div>

        <div className="nav-row">
          <button className="btn btn-ghost" onClick={onBack}>← Back</button>
          <button className="btn btn-primary" onClick={onToggleSave}>
            {saved ? '✓ Saved — remove?' : '♡ Save recipe'}
          </button>
        </div>
      </div>
    </>
  )
}

function NutritionPanel({ n }) {
  // daily value references for the bars
  const rows = [
    ['Protein', n.proteinG, 'g', 50],
    ['Carbs', n.carbsG, 'g', 275],
    ['Fat', n.fatG, 'g', 78],
    ['Fiber', n.fiberG, 'g', 28]
  ]
  const micro = n.micronutrients ?? {}
  const microLabels = {
    ironMg: ['Iron', 'mg'], calciumMg: ['Calcium', 'mg'], potassiumMg: ['Potassium', 'mg'],
    vitaminCMg: ['Vitamin C', 'mg'], vitaminAMcg: ['Vitamin A', 'µg'], folateMcg: ['Folate', 'µg']
  }

  return (
    <div className="nutri-panel">
      <div className="kcal-big">
        <b>{n.calories}</b>
        <span>kcal</span>
      </div>
      <div className="macro-rows">
        {rows.map(([label, val, unit, dv]) => (
          <div key={label} className="macro-row">
            <span className="m-label">{label}</span>
            <div className="m-bar"><i style={{ width: `${Math.min(100, (val / dv) * 100)}%` }} /></div>
            <span className="m-val">{val}{unit}</span>
          </div>
        ))}
      </div>
      {Object.keys(micro).length > 0 && (
        <div className="micro-chips">
          {Object.entries(micro).map(([k, v]) => (
            <span key={k}>{microLabels[k]?.[0] ?? k} {v}{microLabels[k]?.[1] ?? ''}</span>
          ))}
        </div>
      )}
    </div>
  )
}
