import { motion } from 'framer-motion'
import clsx from 'clsx'

export function Tabs({ tabs, value, onChange, accentColor }) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {tabs.map((t) => {
        const active = t.value === value
        return (
          <button
            key={t.value}
            onClick={() => onChange(t.value)}
            className={clsx(
              'relative px-3 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors border',
              active
                ? 'text-white bg-white/10 border-white/15'
                : 'text-white/55 hover:text-white hover:bg-white/5 border-white/10'
            )}
            style={active && accentColor ? {
              background: `linear-gradient(135deg, ${accentColor}33, ${accentColor}11)`,
              border: `1px solid ${accentColor}55`,
              boxShadow: `0 6px 18px -8px ${accentColor}66`,
            } : undefined}
          >
            {active && (
              <motion.span
                layoutId="tab-pill"
                className="absolute inset-0 rounded-xl"
                style={accentColor ? { border: `1px solid ${accentColor}55` } : undefined}
                transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }}
              />
            )}
            <span className="relative">{t.label}</span>
          </button>
        )
      })}
    </div>
  )
}

