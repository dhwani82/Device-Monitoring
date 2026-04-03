import type { SoundMode } from '../../types/device'

const OPTIONS: { value: SoundMode; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'noise_reduction', label: 'Noise Reduction' },
  { value: 'speech_focus', label: 'Speech Focus' },
]

export type SoundModeSelectorProps = {
  value: SoundMode
  disabled?: boolean
  onChange: (mode: SoundMode) => void
}

export function SoundModeSelector({ value, disabled, onChange }: SoundModeSelectorProps) {
  return (
    <div className="dm-control">
      <label className="dm-control__label" htmlFor="sound-mode">
        Sound mode
      </label>
      <div className="dm-select-wrap">
        <select
          id="sound-mode"
          className="dm-select"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value as SoundMode)}
        >
          {OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <span className="dm-select__chev" aria-hidden>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
      {disabled ? <p className="dm-control__hint">Updating…</p> : null}
    </div>
  )
}
