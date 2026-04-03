import type { ReactNode } from 'react'
import type { ConnectionStatus } from '../../types/device'

export type StatusCardAccent = 'default' | 'success' | 'warning' | 'danger'

const accentClass: Record<StatusCardAccent, string> = {
  default: '',
  success: 'dm-card--accent-success',
  warning: 'dm-card--accent-warning',
  danger: 'dm-card--accent-danger',
}

type BatteryProps = {
  variant: 'battery'
  percent: number
}

type ConnectionProps = {
  variant: 'connection'
  status: ConnectionStatus
}

type SignalProps = {
  variant: 'signal'
  dbm: number
}

export type StatusCardProps = (BatteryProps | ConnectionProps | SignalProps) & {
  /** Optional override for the card chrome */
  icon?: ReactNode
}

const connectionLabels: Record<ConnectionStatus, string> = {
  connected: 'Online',
  disconnected: 'Offline',
  connecting: 'Connecting…',
}

function batteryAccent(percent: number): StatusCardAccent {
  if (percent <= 15) return 'danger'
  if (percent <= 25) return 'warning'
  return 'success'
}

function connectionAccent(status: ConnectionStatus): StatusCardAccent {
  if (status === 'connected') return 'success'
  if (status === 'connecting') return 'warning'
  return 'danger'
}

function signalAccent(dbm: number): StatusCardAccent {
  if (dbm >= -75) return 'success'
  if (dbm >= -90) return 'warning'
  return 'danger'
}

function signalQuality(dbm: number): string {
  if (dbm >= -60) return 'Excellent'
  if (dbm >= -75) return 'Good'
  if (dbm >= -90) return 'Fair'
  return 'Weak'
}

export function StatusCard(props: StatusCardProps) {
  const { variant, icon } = props

  if (variant === 'battery') {
    const clamped = Math.max(0, Math.min(100, props.percent))
    const accent = batteryAccent(clamped)
    return (
      <article className={`dm-card ${accentClass[accent]}`}>
        <div className="dm-card__head">
          <span className="dm-card__icon" aria-hidden>
            {icon ?? (
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="2" y="7" width="18" height="10" rx="2" />
                <path d="M22 11v2" strokeLinecap="round" />
                <rect x="5" y="10" width={14 * (clamped / 100)} height="4" rx="1" fill="currentColor" stroke="none" />
              </svg>
            )}
          </span>
          <span className="dm-card__label">Battery</span>
        </div>
        <div className="dm-card__body">
          <div className="dm-metric">
            <span className="dm-metric__value">{clamped}%</span>
            <span className="dm-metric__hint">charge remaining</span>
          </div>
          <div className="dm-progress" role="progressbar" aria-valuenow={clamped} aria-valuemin={0} aria-valuemax={100}>
            <div className="dm-progress__fill" style={{ width: `${clamped}%` }} />
          </div>
        </div>
      </article>
    )
  }

  if (variant === 'connection') {
    const { status } = props
    const accent = connectionAccent(status)
    return (
      <article className={`dm-card ${accentClass[accent]}`}>
        <div className="dm-card__head">
          <span className="dm-card__icon" aria-hidden>
            {icon ?? (
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M5 12.55a11 11 0 0 1 14.08 0" strokeLinecap="round" />
                <path d="M8.53 16.11a6 6 0 0 1 6.95 0" strokeLinecap="round" />
                <circle cx="12" cy="20" r="1" fill="currentColor" stroke="none" />
              </svg>
            )}
          </span>
          <span className="dm-card__label">Connection</span>
        </div>
        <div className="dm-card__body">
          <div className="dm-metric">
            <span className="dm-metric__value dm-metric__value--sm">{connectionLabels[status]}</span>
            <span className="dm-metric__hint">hub link</span>
          </div>
          <div className="dm-pill-row">
            <span className={`dm-pill dm-pill--${status === 'connected' ? 'on' : 'off'}`}>
              {status === 'connected' ? 'Stable' : status === 'connecting' ? 'Handshake' : 'No link'}
            </span>
          </div>
        </div>
      </article>
    )
  }

  const { dbm } = props
  const accent = signalAccent(dbm)
  const label = signalQuality(dbm)

  return (
    <article className={`dm-card ${accentClass[accent]}`}>
      <div className="dm-card__head">
        <span className="dm-card__icon" aria-hidden>
          {icon ?? (
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M2 20h20" strokeLinecap="round" />
              <path d="M5 17v-6" strokeLinecap="round" />
              <path d="M10 17V9" strokeLinecap="round" />
              <path d="M15 17v-3" strokeLinecap="round" />
              <path d="M20 17V5" strokeLinecap="round" />
            </svg>
          )}
        </span>
        <span className="dm-card__label">Signal</span>
      </div>
      <div className="dm-card__body">
        <div className="dm-metric">
          <span className="dm-metric__value">{dbm} dBm</span>
          <span className="dm-metric__hint">{label}</span>
        </div>
      </div>
    </article>
  )
}
