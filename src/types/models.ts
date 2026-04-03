import type { ConnectionStatus, DeviceEvent, SoundMode } from './device'

/**
 * Live telemetry snapshot (no static device metadata).
 * Typically polled from `/api/telemetry`.
 */
export interface TelemetryData {
  batteryPercent: number
  connectionStatus: ConnectionStatus
  signalStrengthDbm: number
  soundMode: SoundMode
  events: DeviceEvent[]
}

/**
 * Semi-static device metadata shown in the info panel.
 */
export interface DeviceInfo {
  firmwareVersion: string
  deviceId?: string
  productName?: string
}

/**
 * User-facing alert derived from telemetry rules (or server-pushed warnings).
 */
export interface DashboardAlert {
  id: string
  severity: 'info' | 'warning' | 'critical'
  title: string
  detail: string
}
