import type { TelemetryData, DeviceInfo, DashboardAlert } from '../types/models'
import type { ConnectionStatus, DeviceEvent, SoundMode } from '../types/device'

/** Base URL for FastAPI (override with `VITE_API_BASE` in `.env`). */
export function getApiBase(): string {
  const raw = import.meta.env.VITE_API_BASE as string | undefined
  const trimmed = raw?.trim().replace(/\/$/, '')
  return trimmed || 'http://127.0.0.1:8000'
}

/** Raw JSON from FastAPI `GET /telemetry` (snake_case). */
export type TelemetryApiResponse = {
  device_name: string
  connection_status: ConnectionStatus
  battery_level: number
  signal_strength: number
  firmware_version: string
  sound_mode: SoundMode
  alerts: DashboardAlert[]
  recent_events: {
    id: string
    timestamp: string
    type: string
    message: string
  }[]
}

export type DeviceStatePayload = TelemetryData &
  Pick<DeviceInfo, 'firmwareVersion'> &
  Partial<Pick<DeviceInfo, 'deviceId' | 'productName'>> & {
    alerts: DashboardAlert[]
  }

function mapTelemetryApi(api: TelemetryApiResponse): DeviceStatePayload {
  const events: DeviceEvent[] = api.recent_events.map((e) => ({
    id: e.id,
    timestamp: e.timestamp,
    type: e.type,
    message: e.message,
  }))

  return {
    batteryPercent: api.battery_level,
    connectionStatus: api.connection_status,
    signalStrengthDbm: api.signal_strength,
    soundMode: api.sound_mode,
    events,
    firmwareVersion: api.firmware_version,
    productName: api.device_name,
    alerts: api.alerts,
  }
}

function toFetchError(err: unknown, context: string): Error {
  if (err instanceof TypeError && String(err.message).toLowerCase().includes('fetch')) {
    return new Error(
      `${context}: cannot reach ${getApiBase()}. Start the FastAPI server (uvicorn) and check the URL.`,
    )
  }
  if (err instanceof Error) return err
  return new Error(`${context}: ${String(err)}`)
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${getApiBase()}${path.startsWith('/') ? path : `/${path}`}`
  let res: Response
  try {
    res = await fetch(url, init)
  } catch (e) {
    throw toFetchError(e, 'Network error')
  }
  if (!res.ok) {
    let detail = res.statusText
    try {
      const text = await res.text()
      if (text) detail = text.length > 160 ? `${text.slice(0, 160)}…` : text
    } catch {
      /* ignore */
    }
    throw new Error(`Request failed (${res.status}): ${detail}`)
  }
  return res.json() as Promise<T>
}

export async function fetchDeviceState(): Promise<DeviceStatePayload> {
  const raw = await requestJson<TelemetryApiResponse>('/telemetry')
  return mapTelemetryApi(raw)
}

export async function updateSoundMode(soundMode: SoundMode): Promise<void> {
  await requestJson<Record<string, unknown>>('/sound-mode', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sound_mode: soundMode }),
  })
}
