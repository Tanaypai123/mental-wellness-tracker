import React, { useState, useRef, useEffect } from 'react';

// Emulates Recharts ResponsiveContainer
export function ResponsiveContainer({ children, height = 300 }) {
  return (
    <div style={{ width: '100%', height: height, position: 'relative' }} className="select-none">
      {children}
    </div>
  );
}

// Emulates Recharts AreaChart
export function AreaChart({ data = [], children }) {
  // Extract configuration from children
  const childrenArray = React.Children.toArray(children);
  const areaChild = childrenArray.find(c => c.type === Area);
  const xAxisChild = childrenArray.find(c => c.type === XAxis);
  const yAxisChild = childrenArray.find(c => c.type === YAxis);
  
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);

  if (!data || data.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center text-slate-500">
        No data available
      </div>
    );
  }

  const dataKey = areaChild ? areaChild.props.dataKey : 'value';
  const xKey = xAxisChild ? xAxisChild.props.dataKey : 'name';
  
  // Find min/max values for scaling
  const values = data.map(d => Number(d[dataKey] || 0));
  const maxVal = Math.max(...values, 10);
  const minVal = Math.min(...values, 0);
  const valRange = maxVal - minVal;

  // SVG viewport dimensions
  const svgWidth = 500;
  const svgHeight = 200;
  const paddingLeft = 40;
  const paddingRight = 15;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;

  // Calculate coordinates
  const points = data.map((d, index) => {
    const x = paddingLeft + (index / (data.length - 1)) * chartWidth;
    const val = Number(d[dataKey] || 0);
    // Inverse y for SVG coordinates (0 is top)
    const y = paddingTop + chartHeight - ((val - minVal) / valRange) * chartHeight;
    return { x, y, value: val, label: d[xKey], raw: d };
  });

  // Construct Area Path (closed polygon)
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${paddingTop + chartHeight} L ${points[0].x} ${paddingTop + chartHeight} Z`;

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Convert mouseX to SVG coordinate scale
    const svgMouseX = (mouseX / rect.width) * svgWidth;
    
    // Find closest point
    let closestIdx = 0;
    let minDiff = Infinity;
    points.forEach((p, i) => {
      const diff = Math.abs(p.x - svgMouseX);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = i;
      }
    });

    setHoveredIndex(closestIdx);
    
    // Position tooltip in real CSS coordinates
    const tooltipX = (points[closestIdx].x / svgWidth) * rect.width;
    const tooltipY = (points[closestIdx].y / svgHeight) * rect.height;
    setTooltipPos({ x: tooltipX, y: tooltipY });
  };

  const handleMouseLeave = () => {
    setHoveredIndex(null);
  };

  // Generate vertical grid lines
  const gridLines = [];
  const yTicks = 4;
  for (let i = 0; i <= yTicks; i++) {
    const y = paddingTop + (i / yTicks) * chartHeight;
    gridLines.push(y);
  }

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full cursor-crosshair"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <svg 
        viewBox={`0 0 ${svgWidth} ${svgHeight}`} 
        className="w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id="areaGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#818cf8" stopOpacity="0.4"/>
            <stop offset="100%" stopColor="#c084fc" stopOpacity="0.0"/>
          </linearGradient>
          <linearGradient id="strokeGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#818cf8"/>
            <stop offset="50%" stopColor="#c084fc"/>
            <stop offset="100%" stopColor="#f472b6"/>
          </linearGradient>
        </defs>

        {/* CartesianGrid */}
        <g stroke="rgba(255, 255, 255, 0.05)" strokeDasharray="3 3">
          {gridLines.map((y, i) => (
            <line key={i} x1={paddingLeft} y1={y} x2={svgWidth - paddingRight} y2={y} />
          ))}
        </g>

        {/* Y Axis Ticks */}
        <g className="text-[9px] fill-slate-400 font-sans" textAnchor="end">
          {gridLines.map((y, i) => {
            const val = Math.round(maxVal - (i / yTicks) * valRange);
            return (
              <text key={i} x={paddingLeft - 8} y={y + 3}>
                {val}
              </text>
            );
          })}
        </g>

        {/* X Axis Labels */}
        <g className="text-[9px] fill-slate-400 font-sans" textAnchor="middle">
          {points.map((p, i) => {
            // Show every tick or alternate ticks on small datasets
            const showTick = data.length <= 7 || i % 2 === 0;
            if (!showTick) return null;
            return (
              <g key={i}>
                <text x={p.x} y={svgHeight - 12}>
                  {p.label}
                </text>
                <line 
                  x1={p.x} y1={svgHeight - 28} 
                  x2={p.x} y2={svgHeight - 24} 
                  stroke="rgba(255, 255, 255, 0.15)"
                />
              </g>
            );
          })}
        </g>

        {/* Area fill */}
        <path d={areaPath} fill="url(#areaGlow)" />

        {/* Line stroke */}
        <path 
          d={linePath} 
          fill="none" 
          stroke="url(#strokeGrad)" 
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Interactive hover line */}
        {hoveredIndex !== null && (
          <line 
            x1={points[hoveredIndex].x} 
            y1={paddingTop} 
            x2={points[hoveredIndex].x} 
            y2={paddingTop + chartHeight} 
            stroke="rgba(129, 140, 248, 0.25)"
            strokeDasharray="2 2"
            strokeWidth="1.5"
          />
        )}

        {/* Interactive Dots */}
        {points.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={hoveredIndex === i ? 6 : 3.5}
            fill={hoveredIndex === i ? '#818cf8' : '#1e1b4b'}
            stroke={hoveredIndex === i ? '#ffffff' : '#818cf8'}
            strokeWidth={hoveredIndex === i ? 2 : 1.5}
            className="transition-all duration-150 ease-out"
          />
        ))}
      </svg>

      {/* HTML Tooltip (Glassmorphism CSS overlay) */}
      {hoveredIndex !== null && (
        <div 
          className="absolute z-30 pointer-events-none rounded-lg p-2.5 border border-slate-700/50 bg-slate-900/90 backdrop-blur-md text-xs shadow-xl text-left transform -translate-x-1/2 -translate-y-full mt-[-10px]"
          style={{ 
            left: `${tooltipPos.x}px`, 
            top: `${tooltipPos.y}px` 
          }}
        >
          <div className="font-semibold text-slate-300 border-b border-slate-700/40 pb-1 mb-1">
            {points[hoveredIndex].label}
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-400 inline-block"></span>
            <span className="text-slate-400 capitalize">{dataKey.replace(/([A-Z])/g, ' $1')}:</span>
            <span className="font-bold text-white">{points[hoveredIndex].value}</span>
          </div>
          {points[hoveredIndex].raw.sleepHours !== undefined && (
            <div className="flex items-center gap-2 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-violet-400 inline-block"></span>
              <span className="text-slate-400">Sleep:</span>
              <span className="font-bold text-white">{points[hoveredIndex].raw.sleepHours} hrs</span>
            </div>
          )}
          {points[hoveredIndex].raw.studyHours !== undefined && (
            <div className="flex items-center gap-2 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-pink-400 inline-block"></span>
              <span className="text-slate-400">Study:</span>
              <span className="font-bold text-white">{points[hoveredIndex].raw.studyHours} hrs</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Dummy components to satisfy imports
export function Area() {}
export function XAxis() {}
export function YAxis() {}
export function CartesianGrid() {}
export function Tooltip() {}
export function BarChart({ data, children }) {
  // A simple bar chart helper using same coordinates
  const childrenArray = React.Children.toArray(children);
  const barChild = childrenArray.find(c => c.type === Bar);
  const xAxisChild = childrenArray.find(c => c.type === XAxis);
  
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);

  if (!data || data.length === 0) return <div className="text-slate-500">No data</div>;

  const dataKey = barChild ? barChild.props.dataKey : 'value';
  const xKey = xAxisChild ? xAxisChild.props.dataKey : 'name';

  const values = data.map(d => Number(d[dataKey] || 0));
  const maxVal = Math.max(...values, 10);
  
  const svgWidth = 500;
  const svgHeight = 200;
  const paddingLeft = 40;
  const paddingRight = 15;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;
  
  const barWidth = (chartWidth / data.length) * 0.6;
  const barSpacing = (chartWidth / data.length) * 0.4;

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    
    // Find closest index
    const svgMouseX = (mouseX / rect.width) * svgWidth;
    let closestIdx = 0;
    let minDiff = Infinity;
    
    data.forEach((d, i) => {
      const barX = paddingLeft + i * (barWidth + barSpacing) + barWidth / 2;
      const diff = Math.abs(barX - svgMouseX);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = i;
      }
    });

    setHoveredIndex(closestIdx);
    
    const barX = paddingLeft + closestIdx * (barWidth + barSpacing) + barWidth / 2;
    const val = Number(data[closestIdx][dataKey] || 0);
    const barY = paddingTop + chartHeight - (val / maxVal) * chartHeight;
    
    setTooltipPos({
      x: (barX / svgWidth) * rect.width,
      y: (barY / svgHeight) * rect.height
    });
  };

  return (
    <div 
      ref={containerRef} 
      className="relative w-full h-full"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoveredIndex(null)}
    >
      <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c084fc"/>
            <stop offset="100%" stopColor="#6366f1"/>
          </linearGradient>
        </defs>
        
        {/* Horizontal lines */}
        {[0, 1, 2, 3, 4].map((i) => {
          const y = paddingTop + (i / 4) * chartHeight;
          return <line key={i} x1={paddingLeft} y1={y} x2={svgWidth - paddingRight} y2={y} stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3"/>;
        })}

        {/* Y ticks */}
        <g className="text-[9px] fill-slate-400" textAnchor="end">
          {[0, 1, 2, 3, 4].map((i) => {
            const y = paddingTop + (i / 4) * chartHeight;
            const val = Math.round(maxVal - (i / 4) * maxVal);
            return <text key={i} x={paddingLeft - 8} y={y + 3}>{val}</text>;
          })}
        </g>

        {/* Bars */}
        {data.map((d, i) => {
          const val = Number(d[dataKey] || 0);
          const barHeight = (val / maxVal) * chartHeight;
          const x = paddingLeft + i * (barWidth + barSpacing) + barSpacing / 2;
          const y = paddingTop + chartHeight - barHeight;

          return (
            <rect
              key={i}
              x={x}
              y={y}
              width={barWidth}
              height={Math.max(barHeight, 2)}
              fill={hoveredIndex === i ? '#fb7185' : 'url(#barGrad)'}
              rx="4"
              className="transition-all duration-200"
            />
          );
        })}

        {/* X labels */}
        <g className="text-[9px] fill-slate-400" textAnchor="middle">
          {data.map((d, i) => {
            const x = paddingLeft + i * (barWidth + barSpacing) + barSpacing / 2 + barWidth / 2;
            return <text key={i} x={x} y={svgHeight - 12}>{d[xKey]}</text>;
          })}
        </g>
      </svg>

      {/* Tooltip */}
      {hoveredIndex !== null && (
        <div 
          className="absolute z-30 pointer-events-none rounded-lg p-2 border border-slate-700 bg-slate-950/95 text-xs shadow-xl text-left transform -translate-x-1/2 -translate-y-full mt-[-10px]"
          style={{ left: `${tooltipPos.x}px`, top: `${tooltipPos.y}px` }}
        >
          <div className="font-semibold text-slate-300 mb-0.5">{data[hoveredIndex][xKey]}</div>
          <div className="flex items-center gap-1.5 text-white">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
            <span className="text-slate-400 capitalize">{dataKey}:</span>
            <span className="font-bold">{data[hoveredIndex][dataKey]}</span>
          </div>
        </div>
      )}
    </div>
  );
}
export function Bar() {}
export function LineChart({ data, children }) {
  // A simple line chart helper
  return <AreaChart data={data}>{children}</AreaChart>;
}
export function Line() {}
export function BarChartWidget() {} // Empty export
export function Cell() {}
export function Legend() {}
export function PieChart() {}
export function Pie() {}
