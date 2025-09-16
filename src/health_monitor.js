import React, { useEffect, useState, useRef } from "react";
import "./App.css";

export default function HealthMonitorDashboard() {
  // New Google Sheet
  const SHEET_ID = "1im5IwQjnuy2E6bS-we5lQDWCvenfZU3D-wcEN3J_ZRw";
  const SHEET_NAME = "Sheet1";

  const [rows, setRows] = useState([]);
  const [latest, setLatest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const canvasRefs = {
    hr: useRef(null),
    spo2: useRef(null),
    bp: useRef(null),
    angle: useRef(null),
    impact: useRef(null),
    temp: useRef(null),
    humidity: useRef(null),
  };

  const endpoint = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(
    SHEET_NAME
  )}`;

  async function fetchSheet() {
    try {
      setLoading(true);
      setError("");

      const resp = await fetch(endpoint, { cache: "no-store" });
      if (!resp.ok) {
        throw new Error(
          `HTTP ${resp.status} – Ensure the sheet is public with "Anyone with the link"`
        );
      }
      const text = await resp.text();
      const jsonStart = text.indexOf("{");
      const jsonEnd = text.lastIndexOf("}") + 1;
      const data = JSON.parse(text.substring(jsonStart, jsonEnd));

      const headers = (data.table.cols || []).map((c) => c.label?.trim());
      const get = (row, idx) => {
        const c = row.c?.[idx];
        return c?.f ?? c?.v ?? null;
      };

      const parsed = data.table.rows
        .map((r) => {
          const obj = {};
          headers.forEach((h, i) => (obj[h] = get(r, i)));
          return {
            date: obj["Date"] || "",
            time: obj["Time"] || "",
            hr: toNumber(obj["HR"]),
            bp: obj["BP"] || "0/0",
            spo2: toNumber(obj["SPO2"]),
            angle: toNumber(obj["Angle"]),
            impact: toNumber(obj["Impact"]),
            temp: toNumber(obj["Temp"]),
            humidity: toNumber(obj["Humidity"]),
          };
        })
        .filter((r) => r.date && r.time);

      if (!parsed.length) throw new Error("No valid rows in sheet");

      setRows(parsed);
      setLatest(parsed[parsed.length - 1]);
      setLastUpdated(new Date().toLocaleString());
    } catch (err) {
      setError(err.message);
      setRows([]);
      setLatest(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchSheet();
    const id = setInterval(fetchSheet, 30000);
    return () => clearInterval(id);
  }, []);

  // Draw trend graphs
  useEffect(() => {
    if (!rows.length) return;

    draw(canvasRefs.hr, rows.map((r, i) => ({ index: i, value: r.hr })), "#e74c3c");
    draw(canvasRefs.spo2, rows.map((r, i) => ({ index: i, value: r.spo2 })), "#3498db");
    draw(
      canvasRefs.bp,
      rows.map((r, i) => ({ index: i, value: parseInt(r.bp.split("/")[0]) || 0 })),
      "#9b59b6"
    );
    draw(canvasRefs.angle, rows.map((r, i) => ({ index: i, value: r.angle })), "#14b8a6");
    draw(canvasRefs.impact, rows.map((r, i) => ({ index: i, value: r.impact })), "#64748b");
    draw(canvasRefs.temp, rows.map((r, i) => ({ index: i, value: r.temp })), "#f59e0b");
    draw(canvasRefs.humidity, rows.map((r, i) => ({ index: i, value: r.humidity })), "#10b981");
  }, [rows]);

  if (loading) {
    return (
      <div className="hd-wrap hd-center hd-gradient">
        <div className="hd-loading">
          <div className="hd-title">Loading health data…</div>
          <div className="hd-sub">Sheet: {SHEET_NAME}</div>
        </div>
      </div>
    );
  }

  if (error || !latest) {
    return (
      <div className="hd-wrap hd-gradient">
        <div className="hd-card hd-error">
          <h2>Error loading data</h2>
          <p>{error}</p>
          <button className="hd-btn" onClick={fetchSheet}>
            Refresh
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="hd-wrap hd-gradient">
      <header className="hd-header">
        <h1>📊 Bowler Health Analysis</h1>
        <p>
          Latest: {latest.date} {latest.time} · Rows: {rows.length} · Updated: {lastUpdated}
        </p>
      </header>

      <div className="hd-grid">
        <MetricCard icon="❤️" title="Heart Rate" value={fmt(latest.hr)} unit="BPM" accent="red" />
        <MetricCard icon="🩺" title="Blood Pressure" value={latest.bp} unit="mmHg" accent="purple" />
        <MetricCard icon="🫁" title="SpO₂" value={fmt(latest.spo2)} unit="%" accent="blue" />
        <MetricCard icon="📐" title="Angle" value={fmt(latest.angle)} unit="°" accent="teal" />
        <MetricCard icon="💥" title="Impact" value={fmt(latest.impact)} unit="" accent="gray" />
        <MetricCard icon="🌡️" title="Temperature" value={fmt(latest.temp)} unit="°C" accent="orange" />
        <MetricCard icon="💧" title="Humidity" value={fmt(latest.humidity)} unit="%" accent="green" />
      </div>

      <section className="hd-trends">
        <Trend title="Heart Rate Trend" refCanvas={canvasRefs.hr} />
        <Trend title="SpO₂ Trend" refCanvas={canvasRefs.spo2} />
        <Trend title="Blood Pressure (Systolic) Trend" refCanvas={canvasRefs.bp} />
        <Trend title="Angle Trend" refCanvas={canvasRefs.angle} />
        <Trend title="Impact Trend" refCanvas={canvasRefs.impact} />
        <Trend title="Temperature Trend" refCanvas={canvasRefs.temp} />
        <Trend title="Humidity Trend" refCanvas={canvasRefs.humidity} />
      </section>
    </div>
  );
}

/* ---------- helpers ---------- */
function toNumber(v) {
  if (v === null || v === undefined || v === "") return null;
  const num = Number(String(v).replace(/[^\d.\-]/g, ""));
  return Number.isFinite(num) ? num : null;
}

function fmt(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return "-";
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

function draw(canvasRef, data, color) {
  if (!canvasRef.current || !data.length) return;
  const canvas = canvasRef.current;
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);

  const padding = 30;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;
  const values = data.map((d) => d.value).filter((v) => v > 0);

  if (!values.length) return;
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const range = maxValue - minValue || 1;

  ctx.strokeStyle = "#e0e0e0";
  for (let i = 0; i <= 5; i++) {
    const y = padding + (chartHeight / 5) * i;
    ctx.beginPath();
    ctx.moveTo(padding, y);
    ctx.lineTo(width - padding, y);
    ctx.stroke();
  }

  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  const stepX = chartWidth / (values.length - 1);
  values.forEach((value, idx) => {
    const x = padding + idx * stepX;
    const y = padding + chartHeight - ((value - minValue) / range) * chartHeight;
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
}

/* ---------- small components ---------- */
function MetricCard({ icon, title, value, unit, accent }) {
  return (
    <div className={`hd-card hd-${accent}`}>
      <div className="hd-card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: "1.15rem" }} aria-hidden="true">{icon}</span>
        <span>{title}</span>
      </div>
      <div className="hd-card-value">
        {value} {unit}
      </div>
    </div>
  );
}

function Trend({ title, refCanvas }) {
  return (
    <div className="hd-trend">
      <h3>{title}</h3>
      <canvas ref={refCanvas} width="380" height="200" />
    </div>
  );
}
