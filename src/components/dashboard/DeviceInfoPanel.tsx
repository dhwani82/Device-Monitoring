import type { DeviceInfo } from '../../types/models'

export type DeviceInfoPanelProps = {
  info: DeviceInfo
}

export function DeviceInfoPanel({ info }: DeviceInfoPanelProps) {
  return (
    <div className="dm-panel dm-panel--meta" aria-label="Device information">
      <h3 className="dm-panel__title">Device</h3>
      <dl className="dm-info-list">
        <div className="dm-info-row">
          <dt>Firmware</dt>
          <dd className="dm-info-mono">{info.firmwareVersion}</dd>
        </div>
        {info.productName ? (
          <div className="dm-info-row">
            <dt>Product</dt>
            <dd>{info.productName}</dd>
          </div>
        ) : null}
        {info.deviceId ? (
          <div className="dm-info-row">
            <dt>Device ID</dt>
            <dd className="dm-info-mono">{info.deviceId}</dd>
          </div>
        ) : null}
      </dl>
    </div>
  )
}
