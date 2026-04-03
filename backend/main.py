"""
Simulated device monitoring API.
Run: uvicorn main:app --reload --port 8000
"""

from __future__ import annotations

import math
import random
import uuid
from datetime import datetime, timezone
from typing import Literal

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# --- Models ---

ConnectionStatus = Literal["connected", "disconnected", "connecting"]
SoundMode = Literal["normal", "noise_reduction", "speech_focus"]
AlertSeverity = Literal["info", "warning", "critical"]


class DeviceEvent(BaseModel):
    id: str
    timestamp: str
    type: str
    message: str


class DeviceAlert(BaseModel):
    id: str
    severity: AlertSeverity
    title: str
    detail: str


class TelemetryResponse(BaseModel):
    device_name: str
    connection_status: ConnectionStatus
    battery_level: int = Field(ge=0, le=100)
    signal_strength: int
    firmware_version: str
    sound_mode: SoundMode
    alerts: list[DeviceAlert]
    recent_events: list[DeviceEvent]


class SoundModeBody(BaseModel):
    sound_mode: SoundMode


# --- Simulated device state ---

class Simulator:
    """Mutable state advanced on each telemetry poll."""

    def __init__(self) -> None:
        self.device_name = "Simulated Earbud Pro"
        self.firmware_version = "2.14.3"
        self.sound_mode: SoundMode = "normal"
        # Smooth battery drift (0–100)
        self._battery_phase = random.uniform(0, math.tau)
        self._signal_base = -62.0
        self.connection_status: ConnectionStatus = "connected"
        self._event_seq = 0
        self.recent_events: list[DeviceEvent] = [
            DeviceEvent(
                id="boot-1",
                timestamp=_iso(-3600),
                type="system",
                message="Device powered on",
            ),
            DeviceEvent(
                id="boot-2",
                timestamp=_iso(-3500),
                type="network",
                message="Paired with hub",
            ),
        ]

    def _tick_battery(self) -> int:
        self._battery_phase += 0.08 + random.uniform(-0.02, 0.02)
        raw = 72 + math.sin(self._battery_phase) * 20 + random.uniform(-3, 3)
        return int(max(5, min(100, round(raw))))

    def _tick_signal(self) -> int:
        self._signal_base += random.uniform(-4, 4)
        self._signal_base = max(-105, min(-45, self._signal_base))
        if self.connection_status != "connected":
            return -120
        return int(round(self._signal_base + random.uniform(-2, 2)))

    def _maybe_flip_connection(self, battery: int) -> None:
        r = random.random()
        if battery < 12 and r < 0.12:
            self.connection_status = "disconnected"
        elif self.connection_status == "disconnected" and r < 0.25:
            self.connection_status = "connecting"
        elif self.connection_status == "connecting" and r < 0.4:
            self.connection_status = "connected"
        elif self.connection_status == "connected" and r < 0.02:
            self.connection_status = "disconnected"

    def _push_event(self, type_: str, message: str) -> None:
        self._event_seq += 1
        ev = DeviceEvent(
            id=f"evt-{uuid.uuid4().hex[:10]}",
            timestamp=_iso(0),
            type=type_,
            message=message,
        )
        self.recent_events.insert(0, ev)
        if len(self.recent_events) > 40:
            self.recent_events.pop()

    def step(self) -> TelemetryResponse:
        battery = self._tick_battery()
        self._maybe_flip_connection(battery)
        signal = self._tick_signal()

        if random.random() < 0.2:
            self._push_event(
                "telemetry",
                f"Sample battery {battery}%, signal {signal} dBm",
            )
        elif random.random() < 0.05:
            self._push_event("sensor", "Ambient noise snapshot recorded")

        alerts = self._build_alerts(battery)

        return TelemetryResponse(
            device_name=self.device_name,
            connection_status=self.connection_status,
            battery_level=battery,
            signal_strength=signal,
            firmware_version=self.firmware_version,
            sound_mode=self.sound_mode,
            alerts=alerts,
            recent_events=list(self.recent_events),
        )

    def _build_alerts(self, battery: int) -> list[DeviceAlert]:
        out: list[DeviceAlert] = []
        if self.connection_status == "disconnected":
            out.append(
                DeviceAlert(
                    id="conn",
                    severity="critical",
                    title="Device disconnected",
                    detail="The device lost its connection to the hub. Check power and range.",
                )
            )
        elif self.connection_status == "connecting":
            out.append(
                DeviceAlert(
                    id="conn-w",
                    severity="warning",
                    title="Reconnecting",
                    detail="Connection is being re-established.",
                )
            )
        if battery <= 20:
            out.append(
                DeviceAlert(
                    id="bat",
                    severity="critical" if battery <= 10 else "warning",
                    title="Low battery",
                    detail=f"Battery is at {battery}%. Charge soon to avoid interruption.",
                )
            )
        return out

    def set_sound_mode(self, mode: SoundMode) -> None:
        self.sound_mode = mode
        label = mode.replace("_", " ")
        self._push_event("audio", f"Sound mode set to {label}")


def _iso(offset_seconds: float) -> str:
    ts = datetime.now(timezone.utc).timestamp() + offset_seconds
    return datetime.fromtimestamp(ts, tz=timezone.utc).isoformat().replace("+00:00", "Z")


sim = Simulator()

app = FastAPI(title="Device Monitoring (Simulated)", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/telemetry", response_model=TelemetryResponse)
def get_telemetry() -> TelemetryResponse:
    """Return current simulated state; battery, signal, and events change each call."""
    return sim.step()


@app.post("/sound-mode")
def post_sound_mode(body: SoundModeBody) -> dict[str, str | SoundMode]:
    sim.set_sound_mode(body.sound_mode)
    return {"ok": True, "sound_mode": sim.sound_mode}


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
