import React, { useState } from "react";
import { createDevice } from "../api";

const deviceOptions = [
  { value: "camera", label: "Camera" },
  { value: "router", label: "Router" },
  { value: "bulb", label: "Bulb" },
  { value: "thermostat", label: "Thermostat" },
  { value: "laptop", label: "Laptop" },
  { value: "sensor", label: "Sensor" },
];

export default function DeviceCreatePanel({ onDeviceCreated }) {
  const [name, setName] = useState("");
  const [deviceType, setDeviceType] = useState("camera");
  const [ipAddress, setIpAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!name.trim()) {
      setStatusMessage("Enter a device name.");
      return;
    }

    setBusy(true);
    setStatusMessage("");
    try {
      const newDevice = await createDevice(name.trim(), deviceType, ipAddress.trim() || undefined);
      setName("");
      setIpAddress("");
      setDeviceType("camera");
      setStatusMessage("Device added successfully.");
      onDeviceCreated?.(newDevice);
    } catch (error) {
      console.error("Create device failed", error);
      setStatusMessage("Failed to add device. Check the backend or network.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-xs">
      <div>
        <h3 className="text-[13px] font-semibold text-slate-100">Add New Device</h3>
        <p className="text-[10px] text-slate-500">Provide a custom name and optional IP address.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-[10px] text-slate-400">
          Device Name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900/80 px-2 py-2 text-[11px] text-slate-100"
            placeholder="e.g. Office Camera"
          />
        </label>

        <label className="block text-[10px] text-slate-400">
          Device Type
          <select
            value={deviceType}
            onChange={(e) => setDeviceType(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900/80 px-2 py-2 text-[11px] text-slate-100"
          >
            {deviceOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block text-[10px] text-slate-400">
        IP Address (optional)
        <input
          value={ipAddress}
          onChange={(e) => setIpAddress(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900/80 px-2 py-2 text-[11px] text-slate-100"
          placeholder="192.168.10.30"
        />
      </label>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center justify-center rounded-lg bg-sky-500 px-4 py-2 text-[11px] font-semibold text-slate-950 disabled:cursor-not-allowed disabled:bg-slate-700"
        >
          {busy ? "Adding..." : "Add Device"}
        </button>
        <span className="text-[10px] text-slate-500">
          Leave IP blank to auto-generate one.
        </span>
      </div>

      {statusMessage && (
        <div className="text-[10px] text-slate-300">{statusMessage}</div>
      )}
    </form>
  );
}
