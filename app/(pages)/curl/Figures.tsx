import differences from './differences.json'
import Plot from './Plot'
import s from './Report.module.css'

// Number of rep_ arrays per file in data_to_model_npz, indexed by set length.
const counts = [0, 0, 0, 7, 5, 19, 18, 16, 7, 11, 16, 17, 10, 23, 15, 10, 11, 15, 10, 3, 5, 8, 4, 3, 6, 1, 0, 1, 1, 4, 1, 0, 1, 1, 0, 2, 0, 1]

export function Distribution() {
  return (
    <figure className={s.figure}>
      <Plot viewBox="-12 -5 562 242" role="img" aria-label="Set lengths range from 3 to 37 reps. The most common length was 13 reps, with 23 sets.">
        <text x="30" y="16">Sets</text>
        {[0, 5, 10, 15, 20].map(n => (
          <g key={n} transform={`translate(30 ${180 - n * 6})`}>
            <text x="-9" y="4" textAnchor="end">{n}</text>
            <path d="M0 0h504" className={s.rule} />
          </g>
        ))}
        {counts.map((n, i) => n > 0 && (
          <rect key={i} x={30 + i * 13.3} y={180 - n * 6} width="10" height={n * 6}
            fill={i === 13 ? 'var(--strong)' : 'var(--bar)'} rx="1">
            <title>{`${i} reps · ${n} ${n === 1 ? 'set' : 'sets'}`}</title>
          </rect>
        ))}
        <path d="M208 36v-14h20" stroke="var(--strong)" fill="none" />
        <text x="235" y="26" className={s.highlight}>23 sets of 13 reps</text>
        {[0, 5, 10, 15, 20, 25, 30, 35].map(n =>
          <text key={n} x={35 + n * 13.3} y="204" textAnchor="middle">{n}</text>
        )}
        <text x="280" y="233" textAnchor="middle">Reps per set</text>
        <g fill="none" stroke="var(--strong)" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <g transform="translate(452 129) scale(.42) rotate(-7) skewX(-9)" strokeWidth="2.1">
            <title>tryhards</title>
            <path d="M7 2Q3 23 10 16M0 9L12 7 M15 8L14 18Q16 6 22 8" />
            <path d="M26 7C22 23 31 16 34 8C34 28 26 34 23 29Q20 25 35 17" />
            <path d="M39 18Q45 -6 41 1L39 18Q49 0 48 13T52 17" />
            <path d="M63 9C60 4 52 13 54 17Q56 21 64 8Q62 20 67 16M70 8L69 18Q72 5 77 9" />
            <path d="M89 9C85 5 78 13 80 17Q84 21 92 0Q86 21 93 16M104 8C101 4 91 10 100 13C109 16 96 21 95 17" />
          </g>
          <path d="M481 137Q498 140 500 159M496 155L500 160L503 154" strokeWidth=".8" />
        </g>
      </Plot>
    </figure>
  )
}

export function Results() {
  return (
    <figure className={s.figure}>
      {[
        { title: 'Last completed rep identified', linear: 36.52, lstm: 65.08 },
        { title: 'Early warning avoided with 2+ reps left', linear: 85.77, lstm: 91.96 },
      ].map(({ title, linear, lstm }) => (
        <div className={s.metric} key={title}>
          <strong>{title}</strong>
          {[linear, lstm].map((value, i) => (
            <div key={value}>
              <span>{i ? 'Hierarchical LSTM' : 'Linear regression'}</span>
              <svg width="100%" height="6" aria-hidden="true">
                <rect width="100%" height="6" fill="var(--line)" rx="2" />
                <rect width={value + '%'} height="6" fill={i ? 'var(--strong)' : 'var(--bar)'} rx="2" />
              </svg>
              <span>{value}%</span>
            </div>
          ))}
        </div>
      ))}
    </figure>
  )
}

// Sorted duration differences, in milliseconds, for sets with eight or more reps.
export function DurationChange() {
  const median = differences[Math.floor(differences.length / 2)] / 1000
  return (
    <figure className={s.figure}>
      <div className={s.durationTitle}>Last rep minus eighth from last</div>
      <Plot viewBox="-54 -18 620 240" role="img" aria-label="182 sets ended slower, four faster and one unchanged. Median increase 2.5 seconds.">
        {[0, 4, 8, 12].map(t =>
          <g key={t} transform={`translate(0 ${180 - t * 15})`}>
            <text x="-8" y="6" textAnchor="end">{t}s</text>
            <path d="M0 0H540" className={s.rule} />
          </g>
        )}
        {differences.map((ms, i) => (
          <rect key={i} x={540 * i / differences.length} width="2.3" height={Math.max(1, Math.abs(ms) * .015)}
            y={180 - Math.max(0, ms * .015)} fill={ms <= 0 ? 'var(--marker)' : 'var(--strong)'}>
            <title>{`${ms > 0 ? '+' : ''}${ms / 1000} s`}</title>
          </rect>
        ))}
        <path d={`M270 ${175 - median * 15}V68h-16`} stroke="var(--marker)" fill="none" />
        <text x="242" y="74" textAnchor="end">Median +{median}s</text>
      </Plot>
      <div className={s.durationKey}><span>4 faster · 1 tied</span><span>182 slower</span></div>
    </figure>
  )
}
