import { useCallback, useEffect, useState } from 'react'
import { fetchDeviceState, updateSoundMode } from '../../api/telemetryClient'
import type { DashboardAlert, DeviceInfo, TelemetryData } from '../../types/models'
import type { SoundMode } from '../../types/device'
import { AlertBanner } from './AlertBanner'
import { DeviceInfoPanel } from './DeviceInfoPanel'
import { EventLogPanel } from './EventLogPanel'
import { SoundModeSelector } from './SoundModeSelector'
import { StatusCard } from './StatusCard'

const POLL_MS = 3000

function splitState(payload: Awaited<ReturnType<typeof fetchDeviceState>>): {
  telemetry: TelemetryData
  deviceInfo: DeviceInfo
  alerts: DashboardAlert[]
} {
  const { firmwareVersion, deviceId, productName, alerts, ...telemetry } = payload
  return {
    telemetry,
    alerts,
    deviceInfo: {
      firmwareVersion,
      ...(deviceId !== undefined ? { deviceId } : {}),
      ...(productName !== undefined ? { productName } : {}),
    },
  }
}

export function Dashboard() {
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null)
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo | null>(null)
  const [alerts, setAlerts] = useState<DashboardAlert[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)
  const [updatingSound, setUpdatingSound] = useState(false)
  const [isInitialLoad, setIsInitialLoad] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const payload = await fetchDeviceState()
      const { telemetry: nextT, deviceInfo: nextInfo, alerts: nextAlerts } = splitState(payload)
      setTelemetry(nextT)
      setDeviceInfo(nextInfo)
      setAlerts(nextAlerts)
      setLoadError(null)
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Failed to load telemetry')
    } finally {
      setIsInitialLoad(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
    const id = window.setInterval(() => {
      void refresh()
    }, POLL_MS)
    return () => window.clearInterval(id)
  }, [refresh])

  const handleSoundMode = useCallback(
    async (mode: SoundMode) => {
      setUpdatingSound(true)
      try {
        await updateSoundMode(mode)
        setLoadError(null)
        await refresh()
      } catch (e) {
        setLoadError(e instanceof Error ? e.message : 'Sound mode update failed')
      } finally {
        setUpdatingSound(false)
      }
    },
    [refresh],
  )

  const showLoading = isInitialLoad && !telemetry && !loadError
  const showDashboard = telemetry !== null && deviceInfo !== null

  return (
    <div className="dm-app">
      <div className="dm-shell">
        <header className="dm-header">
          <div className="dm-header__text">
            <p className="dm-header__eyebrow">Operations</p>
            <h1 className="dm-title">Device monitoring</h1>
            <p className="dm-subtitle">Live telemetry · poll interval 3s</p>
          </div>
        </header>

        <main className="dm-main">
          {loadError ? (
            <div className="dm-banner dm-banner--error" role="alert">
              <span className="dm-banner__icon" aria-hidden>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 8v5M12 16h.01" strokeLinecap="round" />
                </svg>
              </span>
              <div className="dm-banner__body">{loadError}</div>
            </div>
          ) : null}

          {showDashboard ? (
            <>
              <section className="dm-section" aria-labelledby="alerts-heading">
                <h2 id="alerts-heading" className="dm-visually-hidden">
                  Alerts
                </h2>
                <AlertBanner alerts={alerts} />
              </section>

              <section className="dm-section" aria-labelledby="status-heading">
                <div className="dm-section__head">
                  <div>
                    <h2 id="status-heading" className="dm-section__title">
                      Device status
                    </h2>
                    <p className="dm-section__desc">Battery, connectivity, and RF metrics</p>
                  </div>
                </div>
                <div className="dm-card-grid">
                  <StatusCard variant="battery" percent={telemetry.batteryPercent} />
                  <StatusCard variant="connection" status={telemetry.connectionStatus} />
                  <StatusCard variant="signal" dbm={telemetry.signalStrengthDbm} />
                </div>
              </section>

              <div className="dm-lower">
                <section className="dm-section dm-section--controls" aria-labelledby="controls-heading">
                  <div className="dm-section__head">
                    <div>
                      <h2 id="controls-heading" className="dm-section__title">
                        Controls
                      </h2>
                      <p className="dm-section__desc">Device metadata and audio profile</p>
                    </div>
                  </div>
                  <div className="dm-controls-col">
                    <DeviceInfoPanel info={deviceInfo} />
                    <div className="dm-panel dm-panel--control">
                      <h3 className="dm-panel__title">Audio</h3>
                      <SoundModeSelector
                        value={telemetry.soundMode}
                        disabled={updatingSound}
                        onChange={(mode) => {
                          void handleSoundMode(mode)
                        }}
                      />
                    </div>
                  </div>
                </section>

                <section className="dm-section dm-section--logs" aria-labelledby="logs-heading">
                  <div className="dm-section__head dm-section__head--inline">
                    <div>
                      <h2 id="logs-heading" className="dm-section__title">
                        Event log
                      </h2>
                      <p className="dm-section__desc">Recent device and telemetry events</p>
                    </div>
                  </div>
                  <EventLogPanel events={telemetry.events} />
                </section>
              </div>
            </>
          ) : showLoading ? (
            <div className="dm-loading" role="status" aria-live="polite">
              <span className="dm-loading__dot" />
              Loading telemetry…
            </div>
          ) : null}
        </main>
      </div>
    </div>
  )
}
