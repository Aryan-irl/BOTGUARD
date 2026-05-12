/**
 * Incident Log Report Generator
 * Generates reports in CSV, JSON, and HTML formats
 */

/**
 * Generate CSV from events
 */
export function generateCSVReport(events) {
  if (!events || events.length === 0) {
    console.warn("No events to export");
    return null;
  }

  const headers = [
    "Event ID",
    "Timestamp",
    "Device Name",
    "IP Address",
    "Severity",
    "Event Type",
    "Message",
    "Combined Score",
    "Rule Score",
    "Anomaly Score",
    "Label Hint"
  ];

  const rows = events.map(e => [
    e.id,
    new Date(e.timestamp * 1000).toISOString(),
    e.device_name,
    e.ip_address || "N/A",
    e.severity,
    e.event_type,
    `"${(e.message || "").replace(/"/g, '""')}"`, // Escape quotes
    e.scores?.combined?.toFixed(3) || "N/A",
    e.scores?.rule?.toFixed(3) || "N/A",
    e.scores?.anom?.toFixed(3) || "N/A",
    e.label_hint || "N/A"
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map(row => row.join(","))
  ].join("\n");

  return csvContent;
}

/**
 * Generate JSON Report
 */
export function generateJSONReport(events, metadata = {}) {
  const report = {
    generatedAt: new Date().toISOString(),
    totalEvents: events.length,
    severityBreakdown: {
      critical: events.filter(e => e.severity === "critical").length,
      high: events.filter(e => e.severity === "high").length,
      medium: events.filter(e => e.severity === "medium").length,
      low: events.filter(e => e.severity === "low").length
    },
    eventTypeBreakdown: {},
    deviceSummary: {},
    events: events
  };

  // Count by event type
  events.forEach(e => {
    report.eventTypeBreakdown[e.event_type] = (report.eventTypeBreakdown[e.event_type] || 0) + 1;
  });

  // Count by device
  events.forEach(e => {
    if (!report.deviceSummary[e.device_name]) {
      report.deviceSummary[e.device_name] = {
        ipAddress: e.ip_address,
        eventCount: 0,
        severityCounts: { critical: 0, high: 0, medium: 0, low: 0 }
      };
    }
    report.deviceSummary[e.device_name].eventCount++;
    report.deviceSummary[e.device_name].severityCounts[e.severity]++;
  });

  return JSON.stringify(report, null, 2);
}

/**
 * Generate HTML Report
 */
export function generateHTMLReport(events, metadata = {}) {
  const severityColors = {
    critical: "#ef4444",
    high: "#f87171",
    medium: "#fbbf24",
    low: "#10b981"
  };

  const severityBreakdown = {
    critical: events.filter(e => e.severity === "critical").length,
    high: events.filter(e => e.severity === "high").length,
    medium: events.filter(e => e.severity === "medium").length,
    low: events.filter(e => e.severity === "low").length
  };

  const eventTypeMap = {};
  events.forEach(e => {
    eventTypeMap[e.event_type] = (eventTypeMap[e.event_type] || 0) + 1;
  });

  const deviceMap = {};
  events.forEach(e => {
    if (!deviceMap[e.device_name]) {
      deviceMap[e.device_name] = {
        ip: e.ip_address,
        count: 0,
        events: []
      };
    }
    deviceMap[e.device_name].count++;
    deviceMap[e.device_name].events.push(e);
  });

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Incident Log Report</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: #0f172a;
      color: #e2e8f0;
      margin: 0;
      padding: 20px;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 30px;
    }
    h1 {
      color: #60a5fa;
      margin-top: 0;
      border-bottom: 2px solid #334155;
      padding-bottom: 10px;
    }
    h2 {
      color: #93c5fd;
      margin-top: 25px;
      margin-bottom: 15px;
    }
    .metadata {
      background: #0f172a;
      border-left: 4px solid #60a5fa;
      padding: 15px;
      margin-bottom: 20px;
      border-radius: 4px;
    }
    .metric-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 15px;
      margin-bottom: 20px;
    }
    .metric-card {
      background: #0f172a;
      border: 1px solid #334155;
      border-radius: 6px;
      padding: 15px;
      text-align: center;
    }
    .metric-card .label {
      font-size: 12px;
      color: #94a3b8;
      text-transform: uppercase;
      margin-bottom: 5px;
    }
    .metric-card .value {
      font-size: 28px;
      font-weight: bold;
      color: #60a5fa;
    }
    .severity-high { color: #ef4444; }
    .severity-medium { color: #fbbf24; }
    .severity-low { color: #10b981; }
    
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
      background: #0f172a;
      border: 1px solid #334155;
      border-radius: 6px;
      overflow: hidden;
    }
    th {
      background: #1e293b;
      color: #93c5fd;
      padding: 12px;
      text-align: left;
      font-weight: 600;
      border-bottom: 2px solid #334155;
      font-size: 12px;
    }
    td {
      padding: 10px 12px;
      border-bottom: 1px solid #334155;
    }
    tr:last-child td {
      border-bottom: none;
    }
    .event-row {
      background: #1e293b;
    }
    .event-row:hover {
      background: #334155;
    }
    .severity-badge {
      display: inline-block;
      padding: 4px 8px;
      border-radius: 4px;
      font-weight: 600;
      font-size: 11px;
      text-transform: uppercase;
    }
    .badge-critical { background: #7f1d1d; color: #fecaca; }
    .badge-high { background: #7c2d12; color: #fed7aa; }
    .badge-medium { background: #78350f; color: #fde047; }
    .badge-low { background: #064e3b; color: #a7f3d0; }
    
    .footer {
      margin-top: 30px;
      padding-top: 15px;
      border-top: 1px solid #334155;
      color: #94a3b8;
      font-size: 12px;
    }
    .device-section {
      background: #0f172a;
      border-left: 4px solid #60a5fa;
      padding: 15px;
      margin-bottom: 15px;
      border-radius: 4px;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>🛡️ Security Incident Log Report</h1>
    
    <div class="metadata">
      <strong>Report Generated:</strong> ${new Date().toLocaleString()}<br>
      <strong>Total Events:</strong> ${events.length}<br>
      <strong>Time Period:</strong> ${events.length > 0 ? `${new Date(events[events.length - 1].timestamp * 1000).toLocaleString()} to ${new Date(events[0].timestamp * 1000).toLocaleString()}` : "N/A"}
    </div>

    <h2>📊 Summary</h2>
    <div class="metric-grid">
      <div class="metric-card">
        <div class="label">Total Events</div>
        <div class="value">${events.length}</div>
      </div>
      <div class="metric-card">
        <div class="label">Critical</div>
        <div class="value severity-high">${severityBreakdown.critical}</div>
      </div>
      <div class="metric-card">
        <div class="label">High</div>
        <div class="value severity-high">${severityBreakdown.high}</div>
      </div>
      <div class="metric-card">
        <div class="label">Medium</div>
        <div class="value severity-medium">${severityBreakdown.medium}</div>
      </div>
      <div class="metric-card">
        <div class="label">Low</div>
        <div class="value severity-low">${severityBreakdown.low}</div>
      </div>
    </div>

    <h2>🎯 Event Types</h2>
    <table>
      <thead>
        <tr>
          <th>Event Type</th>
          <th>Count</th>
        </tr>
      </thead>
      <tbody>
        ${Object.entries(eventTypeMap).map(([type, count]) => `
          <tr class="event-row">
            <td>${type}</td>
            <td><strong>${count}</strong></td>
          </tr>
        `).join("")}
      </tbody>
    </table>

    <h2>🖥️ Device Summary</h2>
    ${Object.entries(deviceMap).map(([deviceName, data]) => `
      <div class="device-section">
        <strong>${deviceName}</strong> (${data.ip})<br>
        <small style="color: #94a3b8;">Total Events: ${data.count}</small>
      </div>
    `).join("")}

    <h2>📋 Detailed Events</h2>
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Timestamp</th>
          <th>Device</th>
          <th>Severity</th>
          <th>Event Type</th>
          <th>Message</th>
        </tr>
      </thead>
      <tbody>
        ${events.map(e => `
          <tr class="event-row">
            <td>${e.id}</td>
            <td>${new Date(e.timestamp * 1000).toLocaleString()}</td>
            <td>${e.device_name}</td>
            <td><span class="severity-badge badge-${e.severity}">${e.severity}</span></td>
            <td>${e.event_type}</td>
            <td>${e.message}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>

    <div class="footer">
      <p>© 2026 Hybrid IoT Security Lab - Incident Log Report</p>
      <p>This report contains sensitive security information. Please handle with care.</p>
    </div>
  </div>
</body>
</html>
  `;

  return html;
}

/**
 * Download file helper
 */
export function downloadFile(content, filename, mimeType = "text/plain") {
  const blob = new Blob([content], { type: mimeType });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

/**
 * Export events to CSV
 */
export function exportToCSV(events) {
  const csv = generateCSVReport(events);
  if (csv) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, -5);
    downloadFile(csv, `incident-log-${timestamp}.csv`, "text/csv");
  }
}

/**
 * Export events to JSON
 */
export function exportToJSON(events) {
  const json = generateJSONReport(events);
  if (json) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, -5);
    downloadFile(json, `incident-log-${timestamp}.json`, "application/json");
  }
}

/**
 * Export events to HTML
 */
export function exportToHTML(events) {
  const html = generateHTMLReport(events);
  if (html) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, -5);
    downloadFile(html, `incident-log-${timestamp}.html`, "text/html");
  }
}
