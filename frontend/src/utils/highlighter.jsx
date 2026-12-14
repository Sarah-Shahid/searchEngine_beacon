import React from 'react'
import katex from 'katex'

const KATEX_OPTIONS = {
  throwOnError: false,
  strict: false,
  trust: false,
  errorColor: 'inherit',
  macros: {
    '\\Ext': '\\operatorname{Ext}',
    '\\Hom': '\\operatorname{Hom}',
    '\\End': '\\operatorname{End}',
    '\\Ker': '\\operatorname{Ker}',
    '\\Spec': '\\operatorname{Spec}',
    '\\Sym': '\\operatorname{Sym}',
    '\\Tr': '\\operatorname{Tr}',
    '\\tr': '\\operatorname{tr}',
    '\\Q': '\\mathrm{Q}',
    '\\R': '\\mathbb{R}',
    '\\C': '\\mathbb{C}',
    '\\Z': '\\mathbb{Z}',
    '\\N': '\\mathbb{N}',
  },
}

/**
 * Split text into alternating plain-text and `$...$` / `$$...$$` LaTeX segments.
 */
function splitMathSegments(input) {
  const str = String(input)
  const segments = []
  let i = 0
  let plainStart = 0
  const n = str.length

  while (i < n) {
    if (str[i] === '\\' && i + 1 < n && str[i + 1] === '$') {
      i += 2
      continue
    }

    if (str[i] === '$') {
      const delim = str[i + 1] === '$' ? '$$' : '$'
      const dlen = delim.length
      let j = i + dlen
      let found = -1

      while (j < n) {
        if (str[j] === '\\' && j + 1 < n && str[j + 1] === '$') {
          j += 2
          continue
        }
        if (delim === '$$' ? str[j] === '$' && str[j + 1] === '$' : str[j] === '$') {
          found = j
          break
        }
        j += 1
      }

      if (found !== -1) {
        const formula = str.slice(i + dlen, found).trim()
        if (formula.length > 0) {
          if (i > plainStart) {
            segments.push({ type: 'text', value: str.slice(plainStart, i) })
          }
          segments.push({ type: 'math', value: formula, displayMode: delim === '$$' })
          i = found + dlen
          plainStart = i
          continue
        }
      }
    }

    i += 1
  }

  if (plainStart < n) {
    segments.push({ type: 'text', value: str.slice(plainStart) })
  }

  return segments
}

const LATEX_ACCENTS = {
  "'": { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', y: 'ý', c: 'ć', n: 'ń', s: 'ś', z: 'ź', A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú', Y: 'Ý', C: 'Ć', N: 'Ń', S: 'Ś', Z: 'Ź' },
  '"': { a: 'ä', e: 'ë', i: 'ï', o: 'ö', u: 'ü', y: 'ÿ', A: 'Ä', E: 'Ë', I: 'Ï', O: 'Ö', U: 'Ü', Y: 'Ÿ' },
  '`': { a: 'à', e: 'è', i: 'ì', o: 'ò', u: 'ù', A: 'À', E: 'È', I: 'Ì', O: 'Ò', U: 'Ù' },
  '^': { a: 'â', e: 'ê', i: 'î', o: 'ô', u: 'û', A: 'Â', E: 'Ê', I: 'Î', O: 'Ô', U: 'Û' },
  '~': { a: 'ã', n: 'ñ', o: 'õ', A: 'Ã', N: 'Ñ', O: 'Õ' },
  v: { c: 'č', e: 'ě', r: 'ř', s: 'š', z: 'ž', C: 'Č', E: 'Ě', R: 'Ř', S: 'Š', Z: 'Ž' },
  c: { c: 'ç', C: 'Ç', s: 'ş', S: 'Ş' },
  H: { o: 'ő', u: 'ű', O: 'Ő', U: 'Ű' },
}

function decodeLatexTextAccents(text) {
  return String(text)
    .replace(/\{\\(['"`^~vcH])\{?([a-zA-Z])\}?\}/g, (full, cmd, ch) => LATEX_ACCENTS[cmd]?.[ch] ?? full)
    .replace(/\\(['"`^~vcH])\{([a-zA-Z])\}/g, (full, cmd, ch) => LATEX_ACCENTS[cmd]?.[ch] ?? full)
    .replace(/\\(['"`^~])([a-zA-Z])/g, (full, cmd, ch) => LATEX_ACCENTS[cmd]?.[ch] ?? full)
    .replace(/\{\\ss\}/g, 'ß')
}

function renderPlainTokens(text, tokens, pattern, keyPrefix) {
  const cleanText = decodeLatexTextAccents(text)
  if (!tokens.length || !pattern) {
    return cleanText
  }

  const parts = cleanText.split(pattern)
  return parts.map((part, idx) =>
    tokens.includes(part.toLowerCase()) ? (
      <mark
        key={`${keyPrefix}-${idx}`}
        className="bg-amber-200/70 text-ink-900 font-semibold px-0.5 rounded-xs"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={`${keyPrefix}-${idx}`}>{part}</React.Fragment>
    )
  )
}

/**
 * Render LaTeX `$...$` math via KaTeX and highlight matched query tokens inside plain-text segments.
 */
export function HighlightedText({ text = '', query = '' }) {
  if (!text) return null

  const tokens = Array.from(
    new Set(
      (query || '')
        .toLowerCase()
        .match(/[a-z0-9]+/g) || []
    )
  ).filter((t) => t.length >= 2)

  const pattern =
    tokens.length > 0
      ? new RegExp(
          `(${tokens
            .slice()
            .sort((a, b) => b.length - a.length)
            .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
            .join('|')})`,
          'gi'
        )
      : null

  const segments = splitMathSegments(text)

  return (
    <>
      {segments.map((seg, idx) => {
        if (seg.type === 'math') {
          try {
            const html = katex.renderToString(seg.value, {
              ...KATEX_OPTIONS,
              displayMode: false,
            })
            return (
              <span
                key={`math-${idx}`}
                className="beacon-katex"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            )
          } catch {
            return (
              <React.Fragment key={`math-fallback-${idx}`}>
                {renderPlainTokens(`$${seg.value}$`, tokens, pattern, `mf-${idx}`)}
              </React.Fragment>
            )
          }
        }

        return (
          <React.Fragment key={`txt-${idx}`}>
            {renderPlainTokens(seg.value, tokens, pattern, `t-${idx}`)}
          </React.Fragment>
        )
      })}
    </>
  )
}
