// src/pages/AnalysisPage.jsx - Advanced Data Analysis Platform
import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import { Icons } from '../components/Icons';
import Footer from '../components/Footer';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale,
  Filler
} from 'chart.js';
import { Bar, Line, Pie, Scatter, Doughnut, PolarArea, Radar } from 'react-chartjs-2';
import zoomPlugin from 'chartjs-plugin-zoom';
import * as THREE from 'three';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import api from '../utils/axios';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale,
  Filler,
  zoomPlugin
);

export default function AnalysisPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isDark } = useTheme();
  
  // Core State
  const [uploads, setUploads] = useState([]);
  const [selectedUpload, setSelectedUpload] = useState(null);
  const [selectedSheet, setSelectedSheet] = useState('');
  const [availableSheets, setAvailableSheets] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Chart Configuration
  const [chartType, setChartType] = useState('bar');
  const [xField, setXField] = useState('');
  const [yField, setYField] = useState('');
  const [viewMode, setViewMode] = useState('interactive'); // 'interactive', 'classic'
  const [realTimeMode, setRealTimeMode] = useState(false);
  
  // Chart Customization
  const [chartTitle, setChartTitle] = useState('');
  const [showLegend, setShowLegend] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [chartColors, setChartColors] = useState(['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']);
  
  // Refs
  const chartRef = useRef(null);
  const threeRef = useRef({ scene: null, renderer: null, camera: null, canvas: null, animationId: null });
  const chartContainerRef = useRef(null);

  // Load uploads on component mount
  useEffect(() => {
    const loadUploads = async () => {
      try {
        setLoading(true);
        setError(null);
        const { data } = await api.get('/uploads');
        setUploads(data.uploads || []);
        
        // Auto-select upload from URL params
        const uploadId = searchParams.get('uploadId');
        if (uploadId && data.uploads) {
          const upload = data.uploads.find(u => u._id === uploadId);
          if (upload) {
            setSelectedUpload(uploadId);
            setAvailableSheets(upload.sheets || []);
            if (upload.sheets && upload.sheets.length > 0) {
              setSelectedSheet(upload.sheets[0].name);
            }
          }
        }
      } catch (err) {
        setError('Failed to load uploads');
        console.error('Load uploads error:', err);
      } finally {
        setLoading(false);
      }
    };
    
    loadUploads();
  }, [searchParams]);

  // Load upload metadata when upload is selected
  useEffect(() => {
    const fetchUploadData = async () => {
      if (!selectedUpload) {
        setAvailableSheets([]);
        setHeaders([]);
        setRows([]);
        return;
      }
      
      try {
        setLoading(true);
        setError(null);
        
        const { data } = await api.get(`/uploads/${selectedUpload}`);
        const upload = data.upload;
        
        setAvailableSheets(upload.sheets || []);
        
        // Auto-select first sheet if none selected
        if (upload.sheets && upload.sheets.length > 0 && !selectedSheet) {
          setSelectedSheet(upload.sheets[0].name);
          setHeaders(upload.sheets[0].headers || []);
        }
        
      } catch (err) {
        setError('Failed to load upload data');
        console.error('Fetch upload data error:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchUploadData();
  }, [selectedUpload]);

  // Load sheet data when sheet is selected
  useEffect(() => {
    const fetchSheetData = async () => {
      if (!selectedUpload || !selectedSheet) {
        setHeaders([]);
        setRows([]);
        return;
      }
      
      try {
        setLoading(true);
        setError(null);
        
        const response = await api.get(
          `/uploads/${selectedUpload}/data?sheet=${encodeURIComponent(selectedSheet)}&limit=5000`
        );
        
        const sheetData = response.data.data || response.data;
        setRows(sheetData.rows || []);
        setHeaders(sheetData.headers || []);
        
        // Auto-generate chart title
        if (!chartTitle && selectedSheet) {
          setChartTitle(`${selectedSheet} Analysis`);
        }
        
      } catch (err) {
        setError('Failed to load sheet data');
        console.error('Fetch sheet data error:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchSheetData();
  }, [selectedSheet, selectedUpload]);

  // Advanced chart data preparation with multiple chart type support
  const prepareChartData = useCallback(() => {
    if (!rows.length || !xField) return null;
    
    try {
      // Handle different chart types with optimized data processing
      switch (chartType) {
        case 'pie':
        case 'doughnut': {
          const aggregatedData = {};
          rows.forEach(row => {
            const key = String(row[xField] ?? 'Unknown');
            const value = yField ? Number(row[yField] ?? 0) : 1;
            aggregatedData[key] = (aggregatedData[key] || 0) + value;
          });
          
          return {
            labels: Object.keys(aggregatedData),
            datasets: [{
              label: yField || 'Count',
              data: Object.values(aggregatedData),
              backgroundColor: chartColors.slice(0, Object.keys(aggregatedData).length),
              borderColor: chartColors.slice(0, Object.keys(aggregatedData).length),
              borderWidth: 2,
              hoverBorderWidth: 3
            }]
          };
        }
        
        case 'scatter': {
          if (!yField) return null;
          
          const scatterData = rows.map(row => ({
            x: Number(row[xField] ?? 0),
            y: Number(row[yField] ?? 0)
          })).filter(point => !isNaN(point.x) && !isNaN(point.y));
          
          return {
            datasets: [{
              label: `${xField} vs ${yField}`,
              data: scatterData,
              backgroundColor: chartColors[0] + '80',
              borderColor: chartColors[0],
              pointRadius: 6,
              pointHoverRadius: 8
            }]
          };
        }
        
        case 'radar': {
          if (!yField) return null;
          
          const radarData = {};
          rows.forEach(row => {
            const key = String(row[xField] ?? 'Unknown');
            const value = Number(row[yField] ?? 0);
            if (!isNaN(value)) {
              radarData[key] = (radarData[key] || 0) + value;
            }
          });
          
          return {
            labels: Object.keys(radarData),
            datasets: [{
              label: yField,
              data: Object.values(radarData),
              backgroundColor: chartColors[0] + '40',
              borderColor: chartColors[0],
              borderWidth: 2,
              pointBackgroundColor: chartColors[0],
              pointBorderColor: '#fff',
              pointHoverBackgroundColor: '#fff',
              pointHoverBorderColor: chartColors[0]
            }]
          };
        }
        
        default: {
          // Bar, Line, Area charts
          const labels = rows.map(row => String(row[xField] ?? ''));
          const data = rows.map(row => yField ? Number(row[yField] ?? 0) : 1);
          
          return {
            labels,
            datasets: [{
              label: yField || 'Value',
              data,
              backgroundColor: chartType === 'line' ? chartColors[0] + '20' : chartColors[0],
              borderColor: chartColors[0],
              borderWidth: 2,
              fill: chartType === 'line',
              tension: chartType === 'line' ? 0.4 : 0,
              pointRadius: chartType === 'line' ? 4 : 0,
              pointHoverRadius: chartType === 'line' ? 6 : 0
            }]
          };
        }
      }
    } catch (error) {
      console.error('Chart data preparation error:', error);
      return null;
    }
  }, [rows, xField, yField, chartType, chartColors]);

  const chartData = useMemo(() => prepareChartData(), [prepareChartData]);

  // Advanced chart options configuration
  const getChartOptions = useCallback(() => {
    const baseOptions = {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        title: {
          display: !!chartTitle,
          text: chartTitle,
          color: isDark ? '#ffffff' : '#1f2937',
          font: {
            size: 18,
            weight: 'bold'
          },
          padding: 20
        },
        legend: {
          display: showLegend,
          position: 'top',
          labels: {
            color: isDark ? '#ffffff' : '#1f2937',
            usePointStyle: true,
            padding: 20,
            font: {
              size: 12
            }
          }
        },
        tooltip: {
          backgroundColor: isDark ? 'rgba(0, 0, 0, 0.8)' : 'rgba(255, 255, 255, 0.9)',
          titleColor: isDark ? '#ffffff' : '#1f2937',
          bodyColor: isDark ? '#ffffff' : '#1f2937',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)',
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
                label += new Intl.NumberFormat().format(context.parsed.y);
              }
              return label;
            }
          }
        },
        zoom: viewMode === 'interactive' ? {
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
        } : undefined
      },
      scales: ['pie', 'doughnut', 'radar'].includes(chartType) ? {} : {
        x: {
          display: true,
          title: {
            display: true,
            text: xField || 'X Axis',
            color: isDark ? '#ffffff' : '#1f2937',
            font: {
              size: 14,
              weight: 'bold'
            }
          },
          ticks: {
            color: isDark ? '#ffffff' : '#1f2937'
          },
          grid: {
            display: showGrid,
            color: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
          }
        },
        y: {
          display: true,
          title: {
            display: true,
            text: yField || 'Y Axis',
            color: isDark ? '#ffffff' : '#1f2937',
            font: {
              size: 14,
              weight: 'bold'
            }
          },
          ticks: {
            color: isDark ? '#ffffff' : '#1f2937'
          },
          grid: {
            display: showGrid,
            color: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
          }
        }
      },
      animation: {
        duration: 1000,
        easing: 'easeInOutQuart'
      }
    };

    return baseOptions;
  }, [chartTitle, showLegend, showGrid, isDark, xField, yField, chartType, viewMode]);

  // Enhanced 3D Chart Implementation
  const mount3D = useCallback(() => {
    // Cleanup previous 3D scene
    if (threeRef.current.renderer) {
      if (threeRef.current.animationId) {
        cancelAnimationFrame(threeRef.current.animationId);
      }
      threeRef.current.renderer.dispose();
      if (threeRef.current.canvas && threeRef.current.canvas.parentNode) {
        threeRef.current.canvas.parentNode.removeChild(threeRef.current.canvas);
      }
      threeRef.current = { scene: null, renderer: null, camera: null, canvas: null, animationId: null };
    }

    if (!chartContainerRef.current || !rows.length || !yField) return;

    const container = chartContainerRef.current;
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 400;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ 
      preserveDrawingBuffer: true,
      antialias: true,
      alpha: true 
    });
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;

    // Enhanced lighting setup
    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambient);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    scene.add(directionalLight);
    
    const pointLight = new THREE.PointLight(0x4f46e5, 0.5);
    pointLight.position.set(-10, 10, -10);
    scene.add(pointLight);

    // Create 3D columns from data
    const maxItems = Math.min(rows.length, 50);
    const dataValues = rows.slice(0, maxItems).map(row => Number(row[yField] ?? 0));
    const maxValue = Math.max(...dataValues, 1);
    const spacing = 2;
    const columns = [];

    dataValues.forEach((value, index) => {
      const height = Math.max((value / maxValue) * 8, 0.1);
      const geometry = new THREE.BoxGeometry(1.5, height, 1.5);
      
      // Create gradient material
      const hue = (index / dataValues.length) * 360;
      const color = new THREE.Color(`hsl(${hue}, 70%, 60%)`);
      const material = new THREE.MeshPhongMaterial({ 
        color: color,
        shininess: 100,
        transparent: true,
        opacity: 0.9
      });
      
      const column = new THREE.Mesh(geometry, material);
      column.position.set(
        (index - dataValues.length / 2) * spacing, 
        height / 2, 
        0
      );
      column.castShadow = true;
      column.receiveShadow = true;
      
      scene.add(column);
      columns.push(column);
    });

    // Add a ground plane
    const planeGeometry = new THREE.PlaneGeometry(dataValues.length * spacing + 10, 20);
    const planeMaterial = new THREE.MeshPhongMaterial({ 
      color: 0x333333, 
      transparent: true, 
      opacity: 0.3 
    });
    const plane = new THREE.Mesh(planeGeometry, planeMaterial);
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = -0.1;
    plane.receiveShadow = true;
    scene.add(plane);

    // Position camera
    camera.position.set(0, 12, 15);
    camera.lookAt(0, 2, 0);

    // Animation loop with smooth rotation
    let rotationSpeed = 0.005;
    const animate = () => {
      if (realTimeMode) {
        scene.rotation.y += rotationSpeed;
        
        // Animate column heights for real-time effect
        columns.forEach((column, index) => {
          const baseHeight = (dataValues[index] / maxValue) * 8;
          const variation = Math.sin(Date.now() * 0.001 + index) * 0.2;
          const newHeight = Math.max(baseHeight + variation, 0.1);
          
          column.scale.y = newHeight / baseHeight;
          column.position.y = newHeight / 2;
        });
      }
      
      renderer.render(scene, camera);
      threeRef.current.animationId = requestAnimationFrame(animate);
    };
    
    animate();

    // Store references
    threeRef.current = { scene, renderer, camera, canvas, animationId: threeRef.current.animationId };
    
    // Add to container
    container.innerHTML = '';
    container.appendChild(canvas);

    // Handle resize
    const handleResize = () => {
      const newWidth = container.clientWidth || 800;
      const newHeight = container.clientHeight || 400;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };
    
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [rows, yField, realTimeMode]);

  // Effect to mount 3D chart when needed
  useEffect(() => {
    if (chartType === '3d-column') {
      mount3D();
    } else {
      // Cleanup 3D if previously mounted
      if (threeRef.current.renderer) {
        if (threeRef.current.animationId) {
          cancelAnimationFrame(threeRef.current.animationId);
        }
        threeRef.current.renderer.dispose();
        if (threeRef.current.canvas && threeRef.current.canvas.parentNode) {
          threeRef.current.canvas.parentNode.removeChild(threeRef.current.canvas);
        }
        threeRef.current = { scene: null, renderer: null, camera: null, canvas: null, animationId: null };
      }
    }
  }, [chartType, mount3D]);

  // Enhanced export functions
  const downloadPNG = useCallback(async () => {
    try {
      let dataUrl;
      
      if (chartType === '3d-column') {
        const canvas = threeRef.current?.canvas;
        if (!canvas) {
          alert('3D chart not rendered yet. Please wait for the chart to load.');
          return;
        }
        dataUrl = canvas.toDataURL('image/png', 1.0);
      } else {
        // Use html2canvas for better quality
        const chartContainer = chartContainerRef.current;
        if (!chartContainer) {
          alert('Chart not ready. Please wait for the chart to load.');
          return;
        }
        
        const canvas = await html2canvas(chartContainer, {
          backgroundColor: isDark ? '#1f2937' : '#ffffff',
          scale: 2, // Higher resolution
          logging: false
        });
        dataUrl = canvas.toDataURL('image/png', 1.0);
      }
      
      // Create download link
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `sheetora-${chartType}-chart-${new Date().toISOString().slice(0, 10)}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
    } catch (error) {
      console.error('PNG export failed:', error);
      alert('Failed to export PNG. Please try again.');
    }
  }, [chartType, isDark]);

  const downloadPDF = useCallback(async () => {
    try {
      const doc = new jsPDF('landscape', 'mm', 'a4');
      let dataUrl;
      
      if (chartType === '3d-column') {
        const canvas = threeRef.current?.canvas;
        if (!canvas) {
          alert('3D chart not rendered yet. Please wait for the chart to load.');
          return;
        }
        dataUrl = canvas.toDataURL('image/png', 1.0);
      } else {
        const chartContainer = chartContainerRef.current;
        if (!chartContainer) {
          alert('Chart not ready. Please wait for the chart to load.');
          return;
        }
        
        const canvas = await html2canvas(chartContainer, {
          backgroundColor: isDark ? '#1f2937' : '#ffffff',
          scale: 2,
          logging: false
        });
        dataUrl = canvas.toDataURL('image/png', 1.0);
      }
      
      // Add SheeTora branding and metadata
      doc.setFontSize(20);
      doc.setTextColor(59, 130, 246); // Blue color
      doc.text('SheeTora Analytics Report', 20, 20);
      
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text(`Chart Type: ${chartType.charAt(0).toUpperCase() + chartType.slice(1)}`, 20, 35);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 20, 45);
      doc.text(`Data Source: ${selectedSheet || 'Unknown'}`, 20, 55);
      doc.text(`X-Axis: ${xField || 'Not selected'}`, 20, 65);
      doc.text(`Y-Axis: ${yField || 'Not selected'}`, 20, 75);
      doc.text(`Total Records: ${rows.length}`, 20, 85);
      
      // Add chart image
      const imgWidth = 250;
      const imgHeight = 140;
      doc.addImage(dataUrl, 'PNG', 20, 95, imgWidth, imgHeight);
      
      // Add footer
      doc.setFontSize(10);
      doc.setTextColor(128, 128, 128);
      doc.text('Generated by SheeTora - Advanced Excel Analytics Platform', 20, 280);
      
      // Save PDF
      doc.save(`sheetora-${chartType}-analysis-${new Date().toISOString().slice(0, 10)}.pdf`);
      
    } catch (error) {
      console.error('PDF export failed:', error);
      alert('Failed to export PDF. Please try again.');
    }
  }, [chartType, isDark, selectedSheet, xField, yField, rows.length]);

  const saveAnalysis = useCallback(async () => {
    try {
      let imageData = null;
      
      if (chartType === '3d-column') {
        const canvas = threeRef.current?.canvas;
        if (!canvas) {
          alert('3D chart not rendered yet. Please wait for the chart to load.');
          return;
        }
        imageData = canvas.toDataURL('image/png', 1.0);
      } else {
        const chartContainer = chartContainerRef.current;
        if (!chartContainer) {
          alert('Chart not ready. Please wait for the chart to load.');
          return;
        }
        
        const canvas = await html2canvas(chartContainer, {
          backgroundColor: isDark ? '#1f2937' : '#ffffff',
          scale: 1,
          logging: false
        });
        imageData = canvas.toDataURL('image/png', 0.8);
      }
      
      const payload = {
        upload: selectedUpload,
        sheetName: selectedSheet,
        chartType,
        xField,
        yField,
        chartTitle: chartTitle || `${selectedSheet} Analysis`,
        config: {
          viewMode,
          showLegend,
          showGrid,
          chartColors,
          realTimeMode
        },
        imageData,
        metadata: {
          totalRecords: rows.length,
          generatedAt: new Date().toISOString(),
          platform: 'SheeTora Analytics'
        }
      };
      
      await api.post('/analyses', payload);
      alert('Analysis saved successfully!');
      
    } catch (err) {
      console.error('Save analysis failed:', err.response?.data || err.message);
      alert('Failed to save analysis. Please try again.');
    }
  }, [
    chartType, selectedUpload, selectedSheet, xField, yField, chartTitle,
    viewMode, showLegend, showGrid, chartColors, realTimeMode, rows.length, isDark
  ]);

  // Chart rendering component
  const renderChart = () => {
    if (!chartData) return null;
    
    const options = getChartOptions();
    
    switch (chartType) {
      case 'bar':
        return <Bar ref={chartRef} data={chartData} options={options} />;
      case 'line':
        return <Line ref={chartRef} data={chartData} options={options} />;
      case 'pie':
        return <Pie ref={chartRef} data={chartData} options={options} />;
      case 'doughnut':
        return <Doughnut ref={chartRef} data={chartData} options={options} />;
      case 'scatter':
        return <Scatter ref={chartRef} data={chartData} options={options} />;
      case 'radar':
        return <Radar ref={chartRef} data={chartData} options={options} />;
      case 'polarArea':
        return <PolarArea ref={chartRef} data={chartData} options={options} />;
      case '3d-column':
        return <div ref={chartContainerRef} className="w-full h-full" />;
      default:
        return <Bar ref={chartRef} data={chartData} options={options} />;
    }
  };

  return (
    <div className={`min-h-screen ${
      isDark 
        ? 'bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900' 
        : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'
    }`}>
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="relative z-10 min-h-screen">
        {/* Header Section */}
        <motion.div 
          className="glass-card mx-6 mt-6 rounded-2xl"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-0">
              <div className="flex-1">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-4">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <Icons.Chart className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h1 className={`text-xl sm:text-2xl lg:text-3xl font-black ${isDark ? 'text-white' : 'text-gray-900'} leading-tight`}>
                      Advanced Data Analysis
                    </h1>
                    <p className={`text-sm sm:text-base lg:text-xl ${isDark ? 'text-white/70' : 'text-gray-600'} leading-relaxed`}>
                      Interactive charts with real-time capabilities
                    </p>
                  </div>
                </div>
              </div>
              
              {/* View Mode Toggle - Fully Responsive */}
              <div className="flex items-center justify-center lg:justify-end w-full lg:w-auto">
                <div className="flex items-center bg-white/10 rounded-xl p-1 w-full sm:w-auto max-w-sm">
                  <button
                    onClick={() => setViewMode('interactive')}
                    className={`flex-1 sm:flex-none px-2 sm:px-3 lg:px-4 py-2 rounded-lg font-medium text-xs sm:text-sm lg:text-base transition-all ${
                      viewMode === 'interactive' 
                        ? 'bg-blue-500 text-white shadow-lg' 
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    <Icons.Target className="w-3 h-3 sm:w-4 sm:h-4 inline mr-1 sm:mr-2" />
                    <span className="hidden sm:inline">Interactive</span>
                    <span className="sm:hidden">Int.</span>
                  </button>
                  <button
                    onClick={() => setViewMode('classic')}
                    className={`flex-1 sm:flex-none px-2 sm:px-3 lg:px-4 py-2 rounded-lg font-medium text-xs sm:text-sm lg:text-base transition-all ${
                      viewMode === 'classic' 
                        ? 'bg-purple-500 text-white shadow-lg' 
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    <Icons.TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 inline mr-1 sm:mr-2" />
                    <span className="hidden sm:inline">Classic</span>
                    <span className="sm:hidden">Cls.</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8 space-y-6 sm:space-y-8">
          {/* Data Configuration Panel */}
          <motion.div 
            className="glass-card p-4 sm:p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h2 className={`text-lg sm:text-xl font-bold mb-4 sm:mb-6 flex items-center ${isDark ? 'text-white' : 'text-gray-900'}`}>
              <span className="mr-2 text-base sm:text-lg">⚙️</span>
              Data Configuration
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-white/70' : 'text-gray-700'}`}>
                  Select Upload
                </label>
                <select 
                  value={selectedUpload || ''} 
                  onChange={(e) => setSelectedUpload(e.target.value)} 
                  className={`w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    isDark 
                      ? 'bg-white/10 text-white border-white/20' 
                      : 'bg-white text-gray-900 border-gray-300'
                  }`}
                >
                  <option value="">Choose a file...</option>
                  {uploads.map(u => (
                    <option key={u._id} value={u._id} className={isDark ? 'bg-gray-800' : 'bg-white'}>
                      {u.originalName} ({new Date(u.createdAt).toLocaleDateString()})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-white/70' : 'text-gray-700'}`}>
                  Select Sheet
                </label>
                <select 
                  value={selectedSheet} 
                  onChange={(e) => setSelectedSheet(e.target.value)} 
                  className={`w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    isDark 
                      ? 'bg-white/10 text-white border-white/20' 
                      : 'bg-white text-gray-900 border-gray-300'
                  }`}
                >
                  <option value="">Choose a sheet...</option>
                  {availableSheets.map(s => (
                    <option key={s.name} value={s.name} className={isDark ? 'bg-gray-800' : 'bg-white'}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-white/70' : 'text-gray-700'}`}>
                  Chart Type
                </label>
                <select 
                  value={chartType} 
                  onChange={(e) => setChartType(e.target.value)} 
                  className={`w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    isDark 
                      ? 'bg-white/10 text-white border-white/20' 
                      : 'bg-white text-gray-900 border-gray-300'
                  }`}
                >
                  <option value="bar" className={isDark ? 'bg-gray-800' : 'bg-white'}>Bar Chart</option>
                  <option value="line" className={isDark ? 'bg-gray-800' : 'bg-white'}>Line Chart</option>
                  <option value="pie" className={isDark ? 'bg-gray-800' : 'bg-white'}>Pie Chart</option>
                  <option value="scatter" className={isDark ? 'bg-gray-800' : 'bg-white'}>Scatter Plot</option>
                  <option value="doughnut" className={isDark ? 'bg-gray-800' : 'bg-white'}>Doughnut Chart</option>
                  <option value="radar" className={isDark ? 'bg-gray-800' : 'bg-white'}>Radar Chart</option>
                  <option value="3d-column" className={isDark ? 'bg-gray-800' : 'bg-white'}>3D Column Chart</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-white/70' : 'text-gray-700'}`}>
                  X-Axis Field
                </label>
                <select 
                  value={xField} 
                  onChange={(e) => setXField(e.target.value)} 
                  className={`w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    isDark 
                      ? 'bg-white/10 text-white border-white/20' 
                      : 'bg-white text-gray-900 border-gray-300'
                  }`}
                >
                  <option value="">Select X axis...</option>
                  {headers.map(h => (
                    <option key={h} value={h} className={isDark ? 'bg-gray-800' : 'bg-white'}>{h}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-white/70' : 'text-gray-700'}`}>
                  Y-Axis Field
                </label>
                <select 
                  value={yField} 
                  onChange={(e) => setYField(e.target.value)} 
                  className={`w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    isDark 
                      ? 'bg-white/10 text-white border-white/20' 
                      : 'bg-white text-gray-900 border-gray-300'
                  }`}
                >
                  <option value="">Select Y axis...</option>
                  {headers.map(h => (
                    <option key={h} value={h} className={isDark ? 'bg-gray-800' : 'bg-white'}>{h}</option>
                  ))}
                </select>
              </div>
            </div>
          </motion.div>

          {/* Chart Display Area */}
          <motion.div 
            className="glass-card p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            {loading && (
              <div className="flex items-center justify-center py-20">
                <div className="loading-spinner w-8 h-8 mr-3"></div>
                <span className={isDark ? 'text-white' : 'text-gray-900'}>Loading data...</span>
              </div>
            )}

            {error && (
              <div className="text-center py-20">
                <div className="w-20 h-20 bg-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Icons.AlertCircle className="w-10 h-10 text-red-500" />
                </div>
                <h3 className={`text-2xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Error Loading Data</h3>
                <p className={isDark ? 'text-white/70' : 'text-gray-600'}>{error}</p>
              </div>
            )}

            {!loading && !error && chartData && (
              <div className="h-[500px]" ref={chartContainerRef}>
                {renderChart()}
              </div>
            )}

            {!loading && !error && !chartData && (
              <div className="text-center py-20">
                <div className="w-20 h-20 bg-gradient-to-r from-gray-500 to-gray-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Icons.Chart className="w-10 h-10 text-white" />
                </div>
                <h3 className={`text-2xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>No Data Selected</h3>
                <p className={`mb-6 ${isDark ? 'text-white/70' : 'text-gray-600'}`}>
                  Please select an upload, sheet, and configure your chart fields to begin analysis
                </p>
              </div>
            )}
          </motion.div>

          {/* Action Buttons */}
          {chartData && (
            <motion.div 
              className="glass-card p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <h3 className={`text-lg font-bold mb-4 flex items-center ${isDark ? 'text-white' : 'text-gray-900'}`}>
                <Icons.Settings className="w-5 h-5 mr-2" />
                Chart Actions
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                <button onClick={downloadPNG} className="btn-primary flex items-center justify-center w-full py-3 px-4 text-sm sm:text-base">
                  <Icons.Download className="w-4 h-4 mr-2 flex-shrink-0" />
                  <span className="truncate">Export PNG</span>
                </button>
                <button onClick={downloadPDF} className="btn-secondary flex items-center justify-center w-full py-3 px-4 text-sm sm:text-base">
                  <Icons.File className="w-4 h-4 mr-2 flex-shrink-0" />
                  <span className="truncate">Export PDF</span>
                </button>
                <button onClick={saveAnalysis} className="btn-secondary flex items-center justify-center w-full py-3 px-4 text-sm sm:text-base sm:col-span-2 lg:col-span-1">
                  <Icons.Database className="w-4 h-4 mr-2 flex-shrink-0" />
                  <span className="truncate">Save Analysis</span>
                </button>
              </div>
            </motion.div>
          )}
        </div>

        <Footer />
      </div>
    </div>
  );
}
