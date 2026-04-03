export type SoundMode = 'normal' | 'noise_reduction' | 'speech_focus'

export type ConnectionStatus = 'connected' | 'disconnected' | 'connecting'

export interface DeviceEvent {
  id: string
  timestamp: string
  type: string
  message: string
}
