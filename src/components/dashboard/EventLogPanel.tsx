import type { DeviceEvent } from '../../types/device'

export type EventLogPanelProps = {
  events: DeviceEvent[]
}

function formatTime(iso: string): string {
  try {
    const d = new Date(iso)
    return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  } catch {
    return iso
  }
}

export function EventLogPanel({ events }: EventLogPanelProps) {
  return (
    <div className="dm-events" role="region" aria-label="Event log entries">
      <div className="dm-events__toolbar">
        <span className="dm-events__count">{events.length} entries</span>
      </div>
      <div className="dm-events__scroll">
        <ul className="dm-events__list">
          {events.map((e) => (
            <li key={e.id} className="dm-event">
              <span className="dm-event__time">{formatTime(e.timestamp)}</span>
              <span className="dm-event__type">{e.type}</span>
              <span className="dm-event__msg">{e.message}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
