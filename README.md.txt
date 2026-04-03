# Device Monitoring & Control Dashboard

A full-stack dashboard that simulates monitoring and controlling connected devices in real time.

## Tech Stack
- React
- TypeScript
- FastAPI

## Features
- Live telemetry monitoring
- Battery, connection, and signal tracking
- Event log updates
- Sound mode control
- Alert handling

## Run Locally

### Backend
```bash
cd backend
python -m venv .venv
.\.venv\Scripts\Activate
pip install fastapi uvicorn python-multipart
uvicorn main:app --reload