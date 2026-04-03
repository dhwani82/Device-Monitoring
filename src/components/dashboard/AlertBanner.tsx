import type { DashboardAlert } from '../../types/models'

export type AlertBannerProps = {
  alerts: DashboardAlert[]
}

function SeverityIcon({ severity }: { severity: DashboardAlert['severity'] }) {
  if (severity === 'critical') {
    return (
      <span className="dm-alert-item__icon dm-alert-item__icon--crit" aria-hidden>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 9v4M12 17h.01M10.3 3.6L1.8 18.4A2 2 0 003.5 21h17a2 2 0 001.7-2.6L13.7 3.6a2 2 0 00-3.4 0z" strokeLinejoin="round" />
        </svg>
      </span>
    )
  }
  if (severity === 'warning') {
    return (
      <span className="dm-alert-item__icon dm-alert-item__icon--warn" aria-hidden>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v5M12 16h.01" strokeLinecap="round" />
        </svg>
      </span>
    )
  }
  return (
    <span className="dm-alert-item__icon dm-alert-item__icon--info" aria-hidden>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4M12 8h.01" strokeLinecap="round" />
      </svg>
    </span>
  )
}

export function AlertBanner({ alerts }: AlertBannerProps) {
  if (alerts.length === 0) {
    return (
      <div className="dm-alert-block dm-alert-block--clear" aria-label="Alerts">
        <div className="dm-alert-block__inner dm-alert-block__inner--ok">
          <span className="dm-alert-block__ok-dot" aria-hidden />
          <span className="dm-alert-block__ok-text">No active alerts</span>
        </div>
      </div>
    )
  }

  const hasCritical = alerts.some((a) => a.severity === 'critical')
  const severityClass = hasCritical
    ? 'dm-alert-block--has-critical'
    : alerts.some((a) => a.severity === 'warning')
      ? 'dm-alert-block--has-warning'
      : 'dm-alert-block--has-info'

  return (
    <div className={`dm-alert-block ${severityClass}`} aria-label="Alerts">
      <div className="dm-alert-block__banner">
        <span className="dm-alert-block__label">Attention required</span>
        <span className="dm-alert-block__count">{alerts.length}</span>
      </div>
      <ul className="dm-alert-block__list">
        {alerts.map((a) => (
          <li
            key={a.id}
            className={`dm-alert-item dm-alert-item--${a.severity === 'critical' ? 'crit' : a.severity === 'warning' ? 'warn' : 'info'}`}
          >
            <SeverityIcon severity={a.severity} />
            <div className="dm-alert-item__body">
              <div className="dm-alert-item__title">{a.title}</div>
              <p className="dm-alert-item__detail">{a.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
