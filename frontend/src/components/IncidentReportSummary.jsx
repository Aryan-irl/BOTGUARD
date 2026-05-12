// frontend/src/components/IncidentReportSummary.jsx
import React, { useEffect, useState } from "react";
import { AlertTriangle, BarChart3, Zap } from "lucide-react";
import { fetchReportSummary } from "../api";
import { exportToCSV, exportToJSON, exportToHTML } from "../utils/reportGenerator";

export default function IncidentReportSummary({ events }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const data = await fetchReportSummary();
        setSummary(data);
      } catch (error) {
        console.error("Failed to fetch report summary:", error);
      }
    };

    const timer = setInterval(loadSummary, 5000);
    loadSummary();

    return () => clearInterval(timer);
  }, []);

  if (!summary) {
    return <div className="text-slate-400 text-sm">Loading report...</div>;
  }

  const sevBadgeColor = (severity) => {
    switch (severity) {
      case "critical":
        return "text-red-400 bg-red-500/10";
      case "high":
        return "text-orange-400 bg-orange-500/10";
      case "medium":
        return "text-amber-400 bg-amber-500/10";
      case "low":
        return "text-emerald-400 bg-emerald-500/10";
      default:
        return "text-slate-400 bg-slate-500/10";
    }
  };

  return (
    <div className="rounded-lg border border-slate-700/50 bg-slate-900/40 p-4 text-xs">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[13px] font-semibold text-slate-100 flex items-center gap-2">
          <BarChart3 size={16} className="text-blue-400" />
          Incident Report Summary
        </h3>
      </div>

      {/* Severity Breakdown */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        <div className="bg-red-500/10 border border-red-500/30 rounded p-2">
          <div className="text-[10px] text-red-300/70 uppercase">Critical</div>
          <div className="text-lg font-bold text-red-400">
            {summary.severity_breakdown?.critical || 0}
          </div>
        </div>
        <div className="bg-orange-500/10 border border-orange-500/30 rounded p-2">
          <div className="text-[10px] text-orange-300/70 uppercase">High</div>
          <div className="text-lg font-bold text-orange-400">
            {summary.severity_breakdown?.high || 0}
          </div>
        </div>
        <div className="bg-amber-500/10 border border-amber-500/30 rounded p-2">
          <div className="text-[10px] text-amber-300/70 uppercase">Medium</div>
          <div className="text-lg font-bold text-amber-400">
            {summary.severity_breakdown?.medium || 0}
          </div>
        </div>
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded p-2">
          <div className="text-[10px] text-emerald-300/70 uppercase">Low</div>
          <div className="text-lg font-bold text-emerald-400">
            {summary.severity_breakdown?.low || 0}
          </div>
        </div>
      </div>

      {/* Event Types */}
      <div className="mb-4">
        <h4 className="text-[11px] font-semibold text-slate-300 mb-2 uppercase">Event Types</h4>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(summary.event_types || {}).map(([type, count]) => (
            <div
              key={type}
              className="bg-slate-800/40 rounded px-2 py-1.5 border border-slate-700/50"
            >
              <div className="text-[10px] text-slate-400 truncate">{type}</div>
              <div className="text-sm font-bold text-blue-400">{count}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Affected Devices */}
      <div>
        <h4 className="text-[11px] font-semibold text-slate-300 mb-2 uppercase">
          Top Affected Devices
        </h4>
        <div className="space-y-1.5">
          {Object.entries(summary.device_summary || {})
            .sort((a, b) => b[1].event_count - a[1].event_count)
            .slice(0, 5)
            .map(([deviceName, data]) => (
              <div
                key={deviceName}
                className="flex items-center justify-between bg-slate-800/30 rounded px-2 py-1.5 border border-slate-700/30"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-semibold text-slate-200 truncate">
                    {deviceName}
                  </div>
                  <div className="text-[9px] text-slate-400">{data.ip_address}</div>
                </div>
                <div className="flex items-center gap-1 shrink-0 ml-2">
                  {data.severity_counts?.critical > 0 && (
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold ${sevBadgeColor("critical")}`}>
                      C:{data.severity_counts.critical}
                    </span>
                  )}
                  <span className="text-[10px] font-bold text-slate-300 bg-slate-700/40 px-1.5 py-0.5 rounded">
                    {data.event_count}
                  </span>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Export Buttons */}
      <div className="mt-4 flex gap-2 pt-3 border-t border-slate-700/50">
        <button
          onClick={() => {
            if (events && events.length > 0) {
              exportToCSV(events);
            }
          }}
          className="flex-1 text-[10px] bg-blue-600/70 hover:bg-blue-500 text-white rounded px-2 py-1.5 font-semibold transition"
          disabled={!events || events.length === 0}
        >
          📊 CSV
        </button>
        <button
          onClick={() => {
            if (events && events.length > 0) {
              exportToJSON(events);
            }
          }}
          className="flex-1 text-[10px] bg-slate-700 hover:bg-slate-600 text-white rounded px-2 py-1.5 font-semibold transition"
          disabled={!events || events.length === 0}
        >
          📄 JSON
        </button>
        <button
          onClick={() => {
            if (events && events.length > 0) {
              exportToHTML(events);
            }
          }}
          className="flex-1 text-[10px] bg-slate-700 hover:bg-slate-600 text-white rounded px-2 py-1.5 font-semibold transition"
          disabled={!events || events.length === 0}
        >
          🌐 HTML
        </button>
      </div>
    </div>
  );
}
