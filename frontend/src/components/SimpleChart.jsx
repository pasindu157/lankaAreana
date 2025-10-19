// SimpleChart.jsx
import React from 'react';
import './SimpleChart.css';

const SimpleChart = ({ 
  data = [], 
  type = 'line', 
  height = 200, 
  color = '#3B82F6',
  showGrid = true,
  showLabels = true 
}) => {
  console.log('SimpleChart received data:', data);
  console.log('SimpleChart type:', type);
  console.log('SimpleChart height:', height);
  
  if (!data || data.length === 0) {
    console.log('SimpleChart: No data available');
    return (
      <div className="simple-chart-container" style={{ height }}>
        <div className="simple-chart-empty">
          <p>No data available</p>
        </div>
      </div>
    );
  }

  // Normalize data for chart rendering
  const values = data.map(item => item.value || item.revenue || item.users || 0);
  console.log('SimpleChart values:', values);
  
  const maxValue = Math.max(...values);
  const minValue = Math.min(...values);
  const range = maxValue - minValue || 1;
  
  console.log('SimpleChart maxValue:', maxValue, 'minValue:', minValue, 'range:', range);

  // Calculate points for line chart
  const getPoints = () => {
    const width = 100;
    const height = 100;
    const padding = 10; // Add padding to prevent points from touching edges
    const chartWidth = width - (padding * 2);
    const chartHeight = height - (padding * 2);
    const stepX = data.length > 1 ? chartWidth / (data.length - 1) : chartWidth / 2;
    
    return data.map((item, index) => {
      const value = item.value || item.revenue || item.users || 0;
      const x = padding + (index * stepX);
      const y = padding + chartHeight - ((value - minValue) / range) * chartHeight;
      console.log(`Point ${index}: value=${value}, x=${x}, y=${y}, range=${range}`);
      return `${x},${y}`;
    }).join(' ');
  };

  // Calculate bars for bar chart
  const getBars = () => {
    const padding = 10;
    const chartWidth = 100 - (padding * 2);
    const chartHeight = 100 - (padding * 2);
    const barWidth = chartWidth / data.length;
    const barSpacing = barWidth * 0.1;
    const actualBarWidth = barWidth - barSpacing;
    
    return data.map((item, index) => {
      const value = item.value || item.revenue || item.users || 0;
      const barHeight = ((value - minValue) / range) * chartHeight;
      const x = padding + (index * barWidth) + (barSpacing / 2);
      const y = padding + chartHeight - barHeight;
      
      console.log(`Bar ${index}: value=${value}, x=${x}, y=${y}, width=${actualBarWidth}, height=${barHeight}`);
      
      return {
        x,
        y,
        width: actualBarWidth,
        height: barHeight,
        value
      };
    });
  };

  const formatValue = (value) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toString();
  };

  const formatLabel = (item) => {
    if (item.label) return item.label;
    if (item.month && item.year) {
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                         'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${monthNames[item.month - 1]} ${item.year}`;
    }
    return item.name || `Item ${data.indexOf(item) + 1}`;
  };

  return (
    <div className="simple-chart-container" style={{ height: `${height}px` }}>
      <div className="simple-chart-wrapper" style={{ height: '100%' }}>
        <svg
          viewBox="0 0 100 100"
          className="simple-chart-svg"
          preserveAspectRatio="xMidYMid meet"
          style={{ width: '100%', height: '100%' }}
        >
          {/* Grid lines */}
          {showGrid && (
            <g className="simple-chart-grid">
              {[0, 25, 50, 75, 100].map((y, index) => (
                <line
                  key={index}
                  x1="0"
                  y1={y}
                  x2="100"
                  y2={y}
                  stroke="#E5E7EB"
                  strokeWidth="0.5"
                  opacity="0.5"
                />
              ))}
            </g>
          )}

          {/* Chart content */}
          {type === 'line' && (
            <g className="simple-chart-line">
              <polyline
                points={getPoints()}
                fill="none"
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polygon
                points={`0,100 ${getPoints()} 100,100`}
                fill={`url(#gradient-${color.replace('#', '')})`}
                opacity="0.1"
              />
              <defs>
                <linearGradient id={`gradient-${color.replace('#', '')}`} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor={color} stopOpacity="0.3" />
                  <stop offset="100%" stopColor={color} stopOpacity="0" />
                </linearGradient>
              </defs>
            </g>
          )}

          {type === 'bar' && (
            <g className="simple-chart-bars">
              {getBars().map((bar, index) => (
                <rect
                  key={index}
                  x={bar.x}
                  y={bar.y}
                  width={bar.width}
                  height={bar.height}
                  fill={color}
                  opacity="0.8"
                />
              ))}
            </g>
          )}

          {/* Data points */}
          {type === 'line' && data.map((item, index) => {
            const value = item.value || item.revenue || item.users || 0;
            const padding = 10;
            const chartWidth = 100 - (padding * 2);
            const chartHeight = 100 - (padding * 2);
            const stepX = data.length > 1 ? chartWidth / (data.length - 1) : chartWidth / 2;
            const x = padding + (index * stepX);
            const y = padding + chartHeight - ((value - minValue) / range) * chartHeight;
            
            console.log(`Circle ${index}: x=${x}, y=${y}`);
            
            return (
              <circle
                key={index}
                cx={x}
                cy={y}
                r="2"
                fill={color}
                className="simple-chart-point"
              />
            );
          })}
        </svg>

        {/* Labels */}
        {showLabels && (
          <div className="simple-chart-labels">
            <div className="simple-chart-y-labels">
              {[maxValue, maxValue * 0.75, maxValue * 0.5, maxValue * 0.25, minValue].map((value, index) => (
                <div key={index} className="simple-chart-y-label">
                  {formatValue(Math.round(value))}
                </div>
              ))}
            </div>
            <div className="simple-chart-x-labels">
              {data.map((item, index) => (
                <div key={index} className="simple-chart-x-label">
                  {formatLabel(item)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SimpleChart;
