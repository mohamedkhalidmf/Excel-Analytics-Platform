import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Pie, Doughnut, Scatter } from 'react-chartjs-2';
import zoomPlugin from 'chartjs-plugin-zoom';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  zoomPlugin
);

const InteractiveChart = React.memo(({ 
  data, 
  chartType = 'line', 
  title = 'Interactive Chart',
  realTimeData = false,
  onDataUpdate,
  customOptions = {}
}) => {
  const chartRef = useRef(null);
  const [chartData, setChartData] = useState(data);
  const [isAnimating, setIsAnimating] = useState(false);
  const [selectedPoints, setSelectedPoints] = useState([]);
  const [showControls, setShowControls] = useState(false);
  // const [chartOptions, setChartOptions] = useState({});

  // Throttled real-time data updates for better performance
  // const throttledDataUpdate = useCallback(
  //   throttle((newData) => {
  //     setChartData(newData);
  //     onDataUpdate?.(newData);
  //   }, 100), // Update max every 100ms
  //   [onDataUpdate]
  // );

  // Real-time data simulation
  useEffect(() => {
    if (!realTimeData) return;

    const interval = setInterval(() => {
      setChartData(prevData => {
        const newData = { ...prevData };
        
        // Add new data point and remove old ones (sliding window)
        if (newData.datasets && newData.datasets[0]) {
          const dataset = newData.datasets[0];
          const newValue = Math.random() * 100;
          const newLabel = new Date().toLocaleTimeString();
          
          // Add new point
          dataset.data.push(newValue);
          newData.labels.push(newLabel);
          
          // Keep only last 20 points for performance
          if (dataset.data.length > 20) {
            dataset.data.shift();
            newData.labels.shift();
          }
        }
        
        return newData;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [realTimeData]);

  // Memoized chart options for performance
  const chartOptionsConfig = useMemo(() => {
    const baseOptions = {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        title: {
          display: true,
          text: title,
          color: '#ffffff',
          font: {
            size: 18,
            weight: 'bold'
          }
        },
        legend: {
          position: 'top',
          labels: {
            color: '#ffffff',
            usePointStyle: true,
            padding: 20
          }
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          titleColor: '#ffffff',
          bodyColor: '#ffffff',
          borderColor: 'rgba(255, 255, 255, 0.2)',
          borderWidth: 1,
          cornerRadius: 8,
          displayColors: true,
          callbacks: {
            label: function(context) {
              let label = context.dataset.label || '';
              if (label) {
                label += ': ';
              }
              if (context.parsed.y !== null) {
                label += new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: 'USD'
                }).format(context.parsed.y);
              }
              return label;
            }
          }
        },
        zoom: {
          zoom: {
            wheel: {
              enabled: true,
            },
            pinch: {
              enabled: true
            },
            mode: 'xy',
          },
          pan: {
            enabled: true,
            mode: 'xy',
          }
        }
      },
      scales: {
        x: {
          display: true,
          title: {
            display: true,
            text: 'X Axis',
            color: '#ffffff'
          },
          ticks: {
            color: '#ffffff'
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.1)'
          }
        },
        y: {
          display: true,
          title: {
            display: true,
            text: 'Y Axis',
            color: '#ffffff'
          },
          ticks: {
            color: '#ffffff'
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.1)'
          }
        }
      },
      animation: {
        duration: 1000,
        easing: 'easeInOutQuart',
        onProgress: () => setIsAnimating(true),
        onComplete: () => setIsAnimating(false)
      },
      onHover: (event, elements) => {
        event.native.target.style.cursor = elements.length > 0 ? 'pointer' : 'default';
      },
      onClick: (event, elements) => {
        if (elements.length > 0) {
          const element = elements[0];
          const datasetIndex = element.datasetIndex;
          const index = element.index;
          const value = chartData.datasets[datasetIndex].data[index];
          const label = chartData.labels[index];
          
          setSelectedPoints(prev => [...prev, { datasetIndex, index, value, label }]);
          
          if (onDataUpdate) {
            onDataUpdate({ datasetIndex, index, value, label });
          }
        }
      }
    };

    return { ...baseOptions, ...customOptions };
  }, [title, customOptions, onDataUpdate]);

  // Chart type specific configurations
  const getChartSpecificOptions = useCallback(() => {
    switch (chartType) {
      case 'line':
        return {
          elements: {
            line: {
              tension: 0.4,
              borderWidth: 3
            },
            point: {
              radius: 6,
              hoverRadius: 8,
              borderWidth: 2
            }
          }
        };
      case 'bar':
        return {
          elements: {
            bar: {
              borderRadius: 8,
              borderSkipped: false
            }
          }
        };
      case 'pie':
      case 'doughnut':
        return {
          cutout: chartType === 'doughnut' ? '60%' : 0,
          elements: {
            arc: {
              borderWidth: 2,
              hoverBorderWidth: 4
            }
          }
        };
      default:
        return {};
    }
  }, [chartType]);

  // Enhanced chart data with gradients
  const enhancedChartData = useCallback(() => {
    if (!chartData || !chartRef.current) return chartData;

    const chart = chartRef.current;
    const ctx = chart.canvas.getContext('2d');

    const enhancedData = { ...chartData };
    
    enhancedData.datasets = enhancedData.datasets.map((dataset, index) => {
      const colors = [
        ['#3b82f6', '#1d4ed8'], // Blue gradient
        ['#10b981', '#059669'], // Green gradient
        ['#f59e0b', '#d97706'], // Yellow gradient
        ['#ef4444', '#dc2626'], // Red gradient
        ['#8b5cf6', '#7c3aed'], // Purple gradient
        ['#06b6d4', '#0891b2'], // Cyan gradient
      ];

      const [startColor, endColor] = colors[index % colors.length];

      if (chartType === 'line') {
        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, startColor + '80');
        gradient.addColorStop(1, startColor + '00');

        return {
          ...dataset,
          borderColor: startColor,
          backgroundColor: gradient,
          fill: true,
          pointBackgroundColor: startColor,
          pointBorderColor: '#ffffff',
          pointHoverBackgroundColor: endColor,
          pointHoverBorderColor: '#ffffff'
        };
      } else if (chartType === 'bar') {
        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, startColor);
        gradient.addColorStop(1, endColor);

        return {
          ...dataset,
          backgroundColor: gradient,
          borderColor: startColor,
          borderWidth: 2,
          hoverBackgroundColor: endColor,
          hoverBorderColor: startColor
        };
      }

      return {
        ...dataset,
        backgroundColor: colors.map(([start]) => start + '80'),
        borderColor: colors.map(([start]) => start),
        borderWidth: 2
      };
    });

    return enhancedData;
  }, [chartData, chartType]);

  // Reset zoom function
  const resetZoom = () => {
    if (chartRef.current) {
      chartRef.current.resetZoom();
    }
  };

  // Export chart function
  const exportChart = (format = 'png') => {
    if (chartRef.current) {
      const url = chartRef.current.toBase64Image();
      const link = document.createElement('a');
      link.download = `chart.${format}`;
      link.href = url;
      link.click();
    }
  };

  // Render appropriate chart component
  const renderChart = () => {
    const finalOptions = { ...chartOptionsConfig, ...getChartSpecificOptions() };
    const finalData = enhancedChartData();

    switch (chartType) {
      case 'line':
        return <Line ref={chartRef} data={finalData} options={finalOptions} />;
      case 'bar':
        return <Bar ref={chartRef} data={finalData} options={finalOptions} />;
      case 'pie':
        return <Pie ref={chartRef} data={finalData} options={finalOptions} />;
      case 'doughnut':
        return <Doughnut ref={chartRef} data={finalData} options={finalOptions} />;
      case 'scatter':
        return <Scatter ref={chartRef} data={finalData} options={finalOptions} />;
      default:
        return <Line ref={chartRef} data={finalData} options={finalOptions} />;
    }
  };

  return (
    <div className="relative">
      {/* Chart Controls */}
      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={() => setShowControls(!showControls)}
          className="w-10 h-10 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center transition-colors"
          title="Chart Controls"
        >
          <span className="text-white">⚙️</span>
        </button>

        {showControls && (
          <div className="absolute top-12 right-0 glass-card p-4 min-w-[200px] animate-slide-up">
            <div className="space-y-3">
              <button
                onClick={resetZoom}
                className="w-full btn-secondary text-sm py-2"
              >
                🔍 Reset Zoom
              </button>
              <button
                onClick={() => exportChart('png')}
                className="w-full btn-secondary text-sm py-2"
              >
                📷 Export PNG
              </button>
              <button
                onClick={() => exportChart('jpg')}
                className="w-full btn-secondary text-sm py-2"
              >
                🖼️ Export JPG
              </button>
              {realTimeData && (
                <div className="flex items-center justify-between">
                  <span className="text-white/70 text-sm">Real-time</span>
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Animation Indicator */}
      {isAnimating && (
        <div className="absolute top-4 left-4 z-10">
          <div className="flex items-center space-x-2 glass-card px-3 py-2">
            <div className="loading-spinner w-4 h-4"></div>
            <span className="text-white/80 text-sm">Updating...</span>
          </div>
        </div>
      )}

      {/* Chart Container */}
      <div className="h-[400px] w-full">
        {renderChart()}
      </div>

      {/* Selected Points Info */}
      {selectedPoints.length > 0 && (
        <div className="mt-4 glass-card p-4">
          <h4 className="text-white font-medium mb-3 flex items-center">
            <span className="mr-2">📊</span>
            Selected Data Points ({selectedPoints.length})
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-32 overflow-y-auto">
            {selectedPoints.slice(-10).map((point, index) => (
              <div key={index} className="flex justify-between items-center p-2 bg-white/5 rounded-lg">
                <span className="text-white/80 text-sm">{point.label}</span>
                <span className="text-white font-medium">{point.value}</span>
              </div>
            ))}
          </div>
          <button
            onClick={() => setSelectedPoints([])}
            className="mt-2 text-white/60 hover:text-white text-sm transition-colors"
          >
            Clear Selection
          </button>
        </div>
      )}

      {/* Chart Instructions */}
      <div className="mt-4 text-center">
        <p className="text-white/60 text-sm">
          💡 Use mouse wheel to zoom, drag to pan, click points to select
        </p>
      </div>
    </div>
  );
});

InteractiveChart.displayName = 'InteractiveChart';

export default InteractiveChart;
