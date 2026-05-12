# backend/app/main.py
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import time

from .schemas import (
    DeviceStatus,
    CreateDeviceRequest,
    IPSEnabledRequest,
    IPSEnabledStatus,
    ToggleRequest,
    StartAttackRequest,
    AttackStatus,
    SecurityEvent,
)
from .models import lab_state

app = FastAPI(title="Hybrid IoT Security Lab")

# CORS for React dev server at http://localhost:5173
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_headers=["*"],
    allow_methods=["*"],
)


@app.on_event("startup")
async def on_startup():
    loop = asyncio.get_event_loop()
    loop.create_task(lab_state.simulation_loop())
    loop.create_task(lab_state.feature_and_detection_loop())


# -------- device endpoints --------

@app.get("/devices", response_model=list[DeviceStatus])
async def list_devices():
    return lab_state.list_devices()


@app.post("/devices", response_model=DeviceStatus)
async def create_device(req: CreateDeviceRequest):
    dev = lab_state.create_device(
        req.name,
        req.device_type,
        ip_address=req.ip_address,
    )
    return dev.to_status()


@app.post("/devices/toggle", response_model=DeviceStatus)
async def toggle_device(req: ToggleRequest):
    try:
        lab_state.toggle_device(req.device_id, req.online)
    except KeyError:
        raise HTTPException(status_code=404, detail="Device not found")
    dev = lab_state.devices[req.device_id]
    return dev.to_status()


# -------- attack endpoints --------

@app.post("/attack/start", response_model=AttackStatus)
async def start_attack(req: StartAttackRequest):
    try:
        await lab_state.start_attack(
            attack_type=req.attack_type,
            target_device_id=req.target_device_id,
            duration_seconds=req.duration_seconds,
        )
    except KeyError:
        raise HTTPException(status_code=404, detail="Target device not found")
    return lab_state.current_attack_status()


@app.post("/attack/stop", response_model=AttackStatus)
async def stop_attack():
    await lab_state.stop_attack()
    return lab_state.current_attack_status()


@app.get("/attack/status", response_model=AttackStatus)
async def attack_status():
    return lab_state.current_attack_status()


# -------- IPS settings --------

@app.get("/settings/ips", response_model=IPSEnabledStatus)
async def get_ips_setting():
    return IPSEnabledStatus(enabled=lab_state.ips_enabled)

@app.post("/settings/ips", response_model=IPSEnabledStatus)
async def set_ips_setting(req: IPSEnabledRequest):
    lab_state.ips_enabled = req.enabled
    return IPSEnabledStatus(enabled=lab_state.ips_enabled)


# -------- events / dashboard --------

@app.get("/events", response_model=list[SecurityEvent])
async def list_events(limit: int = 100):
    return list(reversed(list(lab_state.security_events)[-limit:]))


# -------- incident reports --------

@app.get("/reports/summary")
async def get_report_summary():
    """Get a summary of security incidents"""
    events = list(lab_state.security_events)
    
    severity_counts = {
        "critical": sum(1 for e in events if e.severity == "critical"),
        "high": sum(1 for e in events if e.severity == "high"),
        "medium": sum(1 for e in events if e.severity == "medium"),
        "low": sum(1 for e in events if e.severity == "low"),
    }
    
    event_types = {}
    for e in events:
        event_types[e.event_type] = event_types.get(e.event_type, 0) + 1
    
    device_summary = {}
    for e in events:
        if e.device_name not in device_summary:
            device_summary[e.device_name] = {
                "ip_address": e.ip_address,
                "event_count": 0,
                "severity_counts": {"critical": 0, "high": 0, "medium": 0, "low": 0}
            }
        device_summary[e.device_name]["event_count"] += 1
        device_summary[e.device_name]["severity_counts"][e.severity] += 1
    
    return {
        "total_events": len(events),
        "severity_breakdown": severity_counts,
        "event_types": event_types,
        "device_summary": device_summary,
        "generated_at": time.time()
    }
