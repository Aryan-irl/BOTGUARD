// frontend/src/components/EventLog.jsx
import React, { useState } from "react";
import { Download } from "lucide-react";
import { exportToCSV, exportToJSON, exportToHTML } from "../utils/reportGenerator";

const sevBadgeClass = (sev) => {
  switch (sev) {
    case "high":
      return "bg-red-500/15 text-red-200 border-red-500/60";
    case "medium":
      return "bg-amber-500/10 text-amber-100 border-amber-500/50";
    default:
      return "bg-emerald-500/10 text-emerald-100 border-emerald-500/40";
  }
};

/**
 * EventLog
 * - Parent (SectionCard) height fix karega, yeh hamesha usse full fill karega.
 * - Andar events ke liye scroll.
 */
export default function EventLog({ events = [], className = "" }) {
  const [showExportMenu, setShowExportMenu] = useState(false);

  const handleExport = (format) => {
    if (events.length === 0) {
      alert("No events to export");
      return;
    }
    
    try {
      if (format === "csv") exportToCSV(events);
      else if (format === "json") exportToJSON(events);
      else if (format === "html") exportToHTML(events);
      setShowExportMenu(false);
    } catch (error) {
      console.error("Export failed:", error);
      alert("Failed to export report");
    }
  };

  return (
    <div
      className={
        "flex h-full min-h-0 flex-col rounded-2xl border border-slate-800 bg-slate-950/85 text-xs " +
        className
      }
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800/80">
        <div className="flex flex-col">
          <h3 className="text-[13px] font-semibold text-slate-100">
            Security Events
          </h3>
          <p className="text-[10px] text-slate-500">
            Hybrid IDS detections in real-time.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-slate-900/80 px-2 py-[2px] text-[10px] text-slate-300">
            {events.length} events
          </span>
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="rounded-lg bg-blue-600/80 hover:bg-blue-500 px-2 py-1 text-[10px] font-semibold text-white flex items-center gap-1 transition"
              title="Export incident logs"
            >
              <Download size={14} />
              Export
            </button>
            {showExportMenu && (
              <div className="absolute right-0 mt-1 bg-slate-800 border border-slate-700 rounded-lg shadow-lg z-10">
                <button
                  onClick={() => handleExport("csv")}
                  className="block w-full text-left px-3 py-2 text-[11px] hover:bg-slate-700 rounded-t-lg"
                >
                  📊 Export as CSV
                </button>
                <button
                  onClick={() => handleExport("json")}
                  className="block w-full text-left px-3 py-2 text-[11px] hover:bg-slate-700"
                >
                  📄 Export as JSON
                </button>
                <button
                  onClick={() => handleExport("html")}
                  className="block w-full text-left px-3 py-2 text-[11px] hover:bg-slate-700 rounded-b-lg"
                >
                  🌐 Export as HTML
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Scrollable list */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 py-2.5 space-y-1.5 custom-scrollbar">
        {events.length === 0 && (
          <div className="mt-2 text-[11px] text-slate-500">
            No events yet. Launch an attack from the simulator to see logs here.
          </div>
        )}

        {events.map((e) => (
          <div
            key={e.id}
            className={`flex flex-col gap-0.5 rounded-lg border px-2.5 py-1.5 ${sevBadgeClass(
              e.severity
            )}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="truncate text-[11px] font-semibold">
                  {e.device_name}
                </span>
                <span className="text-[9px] text-slate-300/80">
                  {e.ip_address}
                </span>
              </div>
              <span className="shrink-0 rounded-full bg-slate-950/70 px-1.5 py-[2px] text-[9px] uppercase tracking-wide">
                {e.event_type}
              </span>
            </div>

            <div className="text-[10px] text-slate-100 leading-snug">
              {e.message}
            </div>

            {e.scores &&
              (e.scores.combined !== undefined ||
                e.scores.rule !== undefined ||
                e.scores.anom !== undefined) && (
                <div className="text-[9px] text-slate-200/90">
                  Score:
                  {e.scores.combined !== undefined &&
                    ` hybrid=${e.scores.combined.toFixed(2)}`}
                  {e.scores.rule !== undefined &&
                    ` rule=${e.scores.rule.toFixed(2)}`}
                  {e.scores.anom !== undefined &&
                    ` anom=${e.scores.anom.toFixed(2)}`}
                </div>
              )}

            {e.label_hint && (
              <div className="text-[9px] text-sky-300/90">
                Reason: {e.label_hint}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

