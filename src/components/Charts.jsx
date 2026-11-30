import React, { useState } from 'react';

export function AttendanceTrendChart({ data = [] }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!data.length) {
    return (
      <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
        No attendance records available for the selected range.
      </div>
    );
  }

  const width = 620;
  const height = 230;
  const padLeft = 38;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 34;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const points = data.map((item, idx) => {
    const x =
      data.length === 1
        ? padLeft + chartW / 2
        : padLeft + (idx / (data.length - 1)) * chartW;
    const y = padTop + chartH - (item.percentage / 100) * chartH;
    return { ...item, x, y };
  });

  const linePath = points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} Z`
      : '';

  const thresholdY = padTop + chartH - 0.75 * chartH;
  const hovered = hoveredIdx !== null ? points[hoveredIdx] : null;

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
      >
        <defs>
          <linearGradient id="attendixTrendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6675F5" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#6675F5" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 25, 50, 75, 100].map((tick) => {
          const y = padTop + chartH - (tick / 100) * chartH;
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="var(--border-color)"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10.5"
                fill="var(--text-dim)"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        {/* 75% Threshold Line */}
        <line
          x1={padLeft}
          x2={width - padRight}
          y1={thresholdY}
          y2={thresholdY}
          stroke="#FF647C"
          strokeDasharray="4 4"
          strokeOpacity="0.65"
          strokeWidth="1.2"
        />

        {areaPath && <path d={areaPath} fill="url(#attendixTrendFill)" />}
        {points.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke="#6675F5"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((pt, idx) => {
          const showLabel =
            data.length <= 8 || idx === 0 || idx === data.length - 1 || idx % 2 === 0;
          const isActive = hoveredIdx === idx;
          return (
            <g
              key={pt.date}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{ cursor: 'pointer' }}
            >
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isActive ? 6 : 4}
                fill={pt.percentage < 75 ? '#FF647C' : '#39C6E8'}
                stroke="var(--bg-card)"
                strokeWidth="2"
              />
              <rect
                x={pt.x - 14}
                y={padTop}
                width={28}
                height={chartH}
                fill="transparent"
              />
              {showLabel && (
                <text
                  x={pt.x}
                  y={height - 10}
                  textAnchor="middle"
                  fontSize="10.5"
                  fill="var(--text-muted)"
                >
                  {pt.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {hovered && (
        <div
          style={{
            position: 'absolute',
            top: 8,
            right: 12,
            background: 'var(--bg-sidebar)',
            border: '1px solid var(--border-strong)',
            borderRadius: 10,
            padding: '8px 12px',
            fontSize: 12,
            boxShadow: 'var(--shadow-card)',
            pointerEvents: 'none',
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 2 }}>{hovered.date}</div>
          <div style={{ color: 'var(--secondary)', fontWeight: 600 }}>
            Attendance: {hovered.percentage}%
          </div>
          <div style={{ color: 'var(--text-muted)' }}>
            <span style={{ color: 'var(--present)' }}>{hovered.present} Present</span> ·{' '}
            <span style={{ color: 'var(--absent)' }}>{hovered.absent} Absent</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function DepartmentBreakdownChart({ departments = [] }) {
  if (!departments.length) {
    return (
      <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
        No department data available.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
      {departments.map((dept) => {
        const isLow = dept.total > 0 && dept.percentage < 75;
        const barColor = isLow ? 'var(--absent)' : 'var(--present)';
        return (
          <div key={dept.department} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 13,
              }}
            >
              <span style={{ fontWeight: 600 }}>
                {dept.department}{' '}
                <span style={{ color: 'var(--text-dim)', fontWeight: 400, fontSize: 12 }}>
                  ({dept.studentCount} students)
                </span>
              </span>
              <span
                className="mono"
                style={{
                  fontWeight: 700,
                  color: isLow ? 'var(--absent)' : 'var(--text-main)',
                }}
              >
                {dept.percentage}%
              </span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.min(100, dept.percentage)}%`,
                  background: barColor,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AttendanceRingGauge({ percentage = 0, present = 0, absent = 0 }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;
  const strokeColor = clamped < 75 ? 'var(--absent)' : 'var(--present)';

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 22, flexWrap: 'wrap' }}>
      <div style={{ position: 'relative', width: 132, height: 132, flexShrink: 0 }}>
        <svg width="132" height="132" viewBox="0 0 132 132">
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke="rgba(148, 163, 184, 0.16)"
            strokeWidth="12"
          />
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 66 66)"
            style={{ transition: 'stroke-dashoffset 0.4s ease' }}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ fontSize: 22, fontWeight: 800 }}>{percentage}%</span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Rate</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Present Marks</span>
          <span className="badge badge-present mono">{present}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Absent Marks</span>
          <span className="badge badge-absent mono">{absent}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Threshold</span>
          <span className="badge badge-primary mono">75.0%</span>
        </div>
      </div>
    </div>
  );
}
