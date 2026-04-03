import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'

const TELEMETRY_URL = 'http://127.0.0.1:8000/telemetry'
const POLL_INTERVAL_MS = 3000

export interface TelemetryData {
  device_name: string
  connection_status: string
  battery_level: number
  signal_strength: number
  firmware_version: string
  sound_mode: string
  alerts: string[]
  recent_events: string[]
}

async function fetchTelemetry(): Promise<TelemetryData> {
  const res = await fetch(TELEMETRY_URL)
  if (!res.ok) {
    throw new Error(`Telemetry request failed: ${res.status}`)
  }
  return res.json() as Promise<TelemetryData>
}

const layout: Record<string, CSSProperties> = {
  page: {
    padding: '1.5rem',
    maxWidth: '960px',
    margin: '0 auto',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    color: '#1f2937',
  },
  title: { margin: '0 0 0.25rem', fontSize: '1.5rem', fontWeight: 700 },
  subtitle: { margin: '0 0 1.25rem', fontSize: '0.9rem', color: '#6b7280' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
    gap: '0.875rem',
  },
  card: {
    border: '1px solid #e5e7eb',
    borderRadius: '10px',
    padding: '1rem 1.125rem',
    background: '#fafafa',
    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.06)',
  },
  cardLabel: {
    fontSize: '0.7rem',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    color: '#6b7280',
    margin: '0 0 0.4rem',
  },
  cardValue: {
    fontSize: '1.125rem',
    fontWeight: 600,
    color: '#111827',
    margin: 0,
    lineHeight: 1.3,
    wordBreak: 'break-word',
  },
  loading: {
    padding: '2.5rem 1rem',
    textAlign: 'center',
    color: '#6b7280',
    fontSize: '0.95rem',
  },
  error: {
    padding: '0.75rem 1rem',
    marginBottom: '1rem',
    borderRadius: '8px',
    background: '#fef2f2',
    border: '1px solid #fecaca',
    color: '#b91c1c',
    fontSize: '0.9rem',
  },
}

function TelemetryCard({ label, value }: { label: string; value: string }) {
  return (
    <article style={layout.card}>
      <p style={layout.cardLabel}>{label}</p>
      <p style={layout.cardValue}>{value}</p>
    </article>
  )
}

export function Dashboard() {
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    const load = async (): Promise<void> => {
      try {
        const data = await fetchTelemetry()
        if (!cancelled) {
          setTelemetry(data)
          setError(null)
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Failed to load telemetry')
        }
      }
    }

    void load()
    const intervalId = window.setInterval(() => {
      void load()
    }, POLL_INTERVAL_MS)

    return () => {
      cancelled = true
      window.clearInterval(intervalId)
    }
  }, [])

  const showLoading = telemetry === null && error === null

  return (
    <div style={layout.page}>
      <h1 style={layout.title}>Device telemetry</h1>

      {telemetry ? (
        <p style={layout.subtitle}>{telemetry.device_name}</p>
      ) : (
        <p style={layout.subtitle}>Live device metrics</p>
      )}

      {error ? (
        <p role="alert" style={layout.error}>
          {error}
        </p>
      ) : null}

      {telemetry ? (
        <div style={layout.grid}>
          <TelemetryCard label="Battery" value={`${telemetry.battery_level}%`} />
          <TelemetryCard label="Connection" value={telemetry.connection_status} />
          <TelemetryCard label="Signal" value={String(telemetry.signal_strength)} />
          <TelemetryCard label="Firmware" value={telemetry.firmware_version} />
          <TelemetryCard label="Sound mode" value={telemetry.sound_mode} />
        </div>
      ) : showLoading ? (
        <div style={layout.loading} role="status" aria-live="polite">
          Loading telemetry…
        </div>
      ) : null}
    </div>
  )
}

export default Dashboard
