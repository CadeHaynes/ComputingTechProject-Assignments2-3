/**
 * DataVisualization.jsx
 *
 * Main visualization component that contains three interactive charts for spam detection analytics:
 * 1. Spam/Ham Distribution Pie Chart - Shows the proportion of spam vs legitimate emails
 * 2. Confidence Score Histogram - D3.js interactive histogram with filtering sliders
 * 3. Time Series Line Chart - Shows email classification trends over time
 *
 * This component provides a complete analytics dashboard for the spam detection system.
 */

import React, { useState, useEffect, useRef } from 'react';
import { Pie, Bar, Line } from 'react-chartjs-2';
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
} from 'chart.js';
import * as d3 from 'd3';
import '../styles/data-visualization.css';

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
  ArcElement
);

/**
 * Chart 1: SpamHamPieChart
 *
 * Displays a pie chart showing the distribution of spam vs legitimate emails.
 * Features:
 * - Color-coded slices (red for spam, blue for legitimate)
 * - Interactive tooltips showing counts and percentages
 * - Hover effects for visual feedback
 * - Export to PNG functionality
 *
 * @param {Object} data - Contains spam and ham counts
 * @param {number} data.spam - Total spam emails detected
 * @param {number} data.ham - Total legitimate emails
 */
const SpamHamPieChart = ({ data }) => {
  // Configure pie chart data
  const chartData = {
    labels: ['Spam', 'Ham (Legitimate)'],
    datasets: [
      {
        label: 'Classification Distribution',
        data: [data.spam, data.ham],
        backgroundColor: ['#FF6384', '#36A2EB'], // Red for spam, Blue for legitimate
        borderColor: ['#FF4563', '#1165a4ff'],
        borderWidth: 2,
        hoverOffset: 4,
        // Custom hover effect: one slice dims while the other lightens
        hoverBackgroundColor: function (context) {
          if (context.dataIndex === 0) {
            // When hovering spam (red), make it darker red and legitimate lighter blue
            return ['#fa426aff', '#d2e6f5ff'];
          }
          // When hovering legitimate (blue), make it darker blue and spam lighter red
          return ['#faccd8ff', '#179af0ff'];
        },
      },
    ],
  };

  // Configure pie chart options
  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: { size: 14 },
          padding: 20,
        },
      },
      title: {
        display: true,
        text: 'Spam/Ham Classification Distribution',
        font: { size: 16, weight: 'bold' },
      },
      // Custom tooltip to show count and percentage
      tooltip: {
        callbacks: {
          label: function (context) {
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const value = context.parsed; // Get the actual value (spam or ham count)
            const percentage = ((value / total) * 100).toFixed(2);
            return `${context.label}: ${value} (${percentage}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="chart-container pie-chart-container">
      <Pie data={chartData} options={options} />
      <div className="export-buttons">
        {/* Export pie chart as PNG */}
        <button
          className="export-btn"
          onClick={() => {
            const canvas = document.querySelector('.pie-chart-container canvas');
            if (!canvas) return;

            const imgData = canvas.toDataURL('image/png'); // Convert chart to PNG base64
            const width = canvas.width;
            const height = canvas.height;

            // Create SVG markup that embeds the image
            const svgContent = `
              <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
                <image href="${imgData}" width="${width}" height="${height}" />
              </svg>
            `;

            // Download as .svg file
            const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'spam-ham-chart.svg';
            link.click();
            URL.revokeObjectURL(url);
          }}
        >
          📤 Export Chart (SVG)
        </button>
      </div>
    </div>
  );
};

/**
 * Chart 2: ConfidenceHistogramD3
 *
 * Interactive histogram visualization using D3.js showing the distribution of AI confidence scores.
 * Features:
 * - 15 bins representing confidence ranges from 0.0 (legitimate) to 1.0 (spam)
 * - Min/Max sliders to filter and zoom into specific confidence ranges
 * - Real-time histogram updates based on slider input
 * - Color-coded bars (green for legitimate, blue for uncertain, red for spam)
 * - Interactive tooltips showing exact score ranges and counts
 * - Fully responsive design that adapts to screen size
 * - Export to SVG functionality
 *
 * @param {Array} data - Array of confidence score objects
 * @param {number} data[].score - Confidence score (0.0 to 1.0)
 * @param {number} data[].label - Email classification (0=ham, 1=spam)
 */
const ConfidenceHistogramD3 = ({ data }) => {
  // SVG reference for D3 rendering
  const svgRef = useRef();
  // Container reference for responsive width calculation
  const containerRef = useRef();

  // State for slider values
  const [filteredData, setFilteredData] = useState(data);
  const [minScore, setMinScore] = useState(0); // Min confidence slider (0.0 - 1.0)
  const [maxScore, setMaxScore] = useState(1); // Max confidence slider (0.0 - 1.0)
  const [dimensions, setDimensions] = useState({ width: 700, height: 400 }); // SVG dimensions

  /**
   * Handle window resize to make histogram responsive
   * Dynamically adjusts SVG dimensions based on container width
   */
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.offsetWidth;
        // Calculate width: min 300px, max container width - 60px
        const width = Math.max(containerWidth - 60, 300);
        // Calculate height: maintain aspect ratio (0.6) and cap at 500px
        const height = Math.min(width * 0.6, 500);
        setDimensions({ width, height });
      }
    };
    handleResize(); // Set initial dimensions
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize); // Cleanup listener on unmount
  }, []);

  /**
   * Main D3.js histogram rendering effect
   * Re-runs when sliders change (minScore, maxScore) to filter and update visualization
   */
  useEffect(() => {
    if (!svgRef.current || !data) return;

    // Filter data based on slider values
    const filtered = data.filter((d) => d.score >= minScore && d.score <= maxScore);
    setFilteredData(filtered);

    // Set up margins and calculate inner dimensions
    const margin = { top: 20, right: 30, bottom: 55, left: 60 };
    const width = dimensions.width - margin.left - margin.right;
    const height = dimensions.height - margin.top - margin.bottom;

    // Create 15 bins (buckets) for confidence scores from 0.0 to 1.0
    const bins = d3.bin().domain([0, 1]).thresholds(15)(filtered.map((d) => d.score));

    // Clear previous SVG content
    d3.select(svgRef.current).selectAll('*').remove();

    // Create main SVG group with margins applied
    const svg = d3
      .select(svgRef.current)
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Create scales for x and y axes
    const xScale = d3.scaleLinear().domain([0, 1]).range([0, width]); // Map confidence (0-1) to pixel positions
    const maxCount = d3.max(bins, (d) => d.length) || 1; // Find max frequency
    const yScale = d3.scaleLinear().domain([0, maxCount]).range([height, 0]); // Map frequencies to pixel positions

    // --- Add gridlines for both axes ---
      // X-axis gridlines (vertical lines)
      svg.append('g')
        .attr('class', 'x-grid')
        .attr('transform', `translate(0,${height})`)
        .call(
          d3.axisBottom(xScale)
            .ticks(10)               // Number of vertical grid lines
            .tickSize(-height)       // Extend upward through chart
            .tickFormat('')          // No labels
        )
        .selectAll('line')
        .attr('stroke', '#e0e0e0')
        .attr('stroke-opacity', 0.7);

      // Y-axis gridlines (horizontal lines)
      svg.append('g')
        .attr('class', 'y-grid')
        .call(
          d3.axisLeft(yScale)
            .ticks(8)                // Number of horizontal lines
            .tickSize(-width)        // Extend across chart width
            .tickFormat('')
        )
        .selectAll('line')
        .attr('stroke', '#e0e0e0')
        .attr('stroke-opacity', 0.7);
      
    // Bind histogram data to bars
    const bars = svg.selectAll('rect.bar').data(bins, (d) => d.x0);

    // Create, update, and remove bars with transitions
    bars
      .join(
        // Enter: Create new bars
        (enter) =>
          enter
            .append('rect')
            .attr('class', 'bar')
            .attr('x', (d) => xScale(d.x0))
            .attr('width', (d) => Math.max(0, xScale(d.x1) - xScale(d.x0) - 1))
            .attr('y', height) // Start at bottom
            .attr('height', 0) // Start with no height
            // Color-code bars: green (legitimate), blue (uncertain), red (spam)
            .style('fill', (d) => {
              const t = d.x0; // Get score range start
              if (t < 0.33) return '#aed992ff'; // Green for 0.0-0.33 (definitely legitimate)
              if (t < 0.66) return '#36A2EB'; // Blue for 0.33-0.66 (uncertain)
              return '#f5576c'; // Red for 0.66-1.0 (definitely spam)
            })
            .style('opacity', 0.85)
            .transition() // Animate entrance
            .duration(700)
            .attr('y', (d) => yScale(d.length))
            .attr('height', (d) => height - yScale(d.length)),
        // Update: Transition existing bars to new positions
        (update) =>
          update
            .transition()
            .duration(700)
            .attr('x', (d) => xScale(d.x0))
            .attr('width', (d) => Math.max(0, xScale(d.x1) - xScale(d.x0) - 1))
            .attr('y', (d) => yScale(d.length))
            .attr('height', (d) => height - yScale(d.length)),
        // Exit: Remove bars that are no longer in filtered data
        (exit) =>
          exit.transition().duration(500).attr('y', height).attr('height', 0).remove()
      );

    // Add hover effects to bars
    svg
      .selectAll('rect.bar')
      .on('mouseover', function () {
        d3.select(this)
          .transition()
          .duration(150)
          .style('opacity', 1) // Brighten on hover
          .style('stroke', '#2c3e50')
          .style('stroke-width', 1.5);
      })
      .on('mouseout', function () {
        d3.select(this)
          .transition()
          .duration(150)
          .style('opacity', 0.85) // Dim back to normal
          .style('stroke', 'none');
      });

    // Add tooltips to each bar (show on hover)
    svg
      .selectAll('rect.bar')
      .append('title')
      .text((d) => `Score: ${d.x0.toFixed(2)}-${d.x1.toFixed(2)}\nCount: ${d.length}`);

      
    // Add X-axis (Confidence Score)
    svg
      .append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(xScale))
      .append('text')
      .attr('x', width / 2)
      .attr('y', 40)
      .attr('fill', 'black')
      .style('text-anchor', 'middle')
      .text('Confidence Score');


    // Add Y-axis (Frequency)
    svg
      .append('g')
      .call(d3.axisLeft(yScale))
      .append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -height / 2)
      .attr('y', -45)
      .attr('fill', 'black')
      .style('text-anchor', 'middle')
      .text('Frequency');

    // Add chart title
    svg
      .append('text')
      .attr('x', width / 2)
      .attr('y', -5)
      .style('text-anchor', 'middle')
      .style('font-size', '16px')
      .style('font-weight', 'bold')
      .text('Prediction Confidence Score Distribution');
  }, [minScore, maxScore, data, dimensions]);

  return (
    <div ref={containerRef} className="chart-container histogram-container">
      {/* Min/Max score filter sliders */}
      <div className="filter-controls">
        {/* Min Score Slider */}
        <div className="filter-group">
          <label>
            Min Score: <span className="score-value">{minScore.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={minScore}
            onChange={(e) => setMinScore(parseFloat(e.target.value))}
            className="slider"
          />
        </div>

        {/* Max Score Slider */}
        <div className="filter-group">
          <label>
            Max Score: <span className="score-value">{maxScore.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={maxScore}
            onChange={(e) => setMaxScore(parseFloat(e.target.value))}
            className="slider"
          />
        </div>

        {/* Display count of filtered predictions */}
        <div className="filter-info">
          Showing {filteredData.length} of {data.length} predictions
        </div>
      </div>

      {/* SVG container for D3.js histogram */}
      <svg ref={svgRef}></svg>

      {/* Export button */}
      <div className="export-buttons">
        <button
          className="export-btn"
          onClick={() => {
            const svg = svgRef.current;
            if (!svg) return;
            // Convert SVG to blob and download as SVG file
            const svgData = new XMLSerializer().serializeToString(svg);
            const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
            const svgUrl = URL.createObjectURL(svgBlob);
            const downloadLink = document.createElement('a');
            downloadLink.href = svgUrl;
            downloadLink.download = 'confidence-histogram.svg';
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
          }}
        >
          📤 Export Chart (SVG)
        </button>
      </div>
    </div>
  );
};

/**
 * Chart 3: TimeSeriesLineChart
 *
 * Displays a line chart showing email classification trends over time.
 * Features:
 * - Time range filter (last 7, 30, or 90 days)
 * - Toggle series visibility (show spam only, ham only, or both)
 * - Smooth curve interpolation for better visualization
 * - Interactive tooltips showing exact counts per date
 * - Responsive height adjustment for mobile/tablet/desktop
 * - Export to PNG functionality
 *
 * @param {Array} data - Array of email prediction objects with date and label
 * @param {string} data[].date - Date of scan (YYYY-MM-DD format)
 * @param {number} data[].label - Email classification (0=ham/legitimate, 1=spam)
 */
const TimeSeriesLineChart = ({ data }) => {
  // State for time range filter (7 days, 30 days, or 90 days)
  const [timeRange, setTimeRange] = useState('7days');
  // State for series visibility (all, spam only, or ham only)
  const [selectedLabel, setSelectedLabel] = useState('all');
  // State for responsive chart height
  const [chartHeight, setChartHeight] = useState(400);

  /**
   * Handle responsive height adjustment
   * Smaller screen sizes get shorter charts to prevent excessive scrolling
   */
  useEffect(() => {
    const updateHeight = () => {
      const height = window.innerWidth < 768 ? 300 : 400; // 300px on mobile/tablet, 400px on desktop
      setChartHeight(height);
    };
    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight); // Cleanup on unmount
  }, []);

  /**
   * Process raw prediction data into time series format
   * Groups predictions by date and counts spam vs legitimate for each day
   * Filters results based on selected time range
   */
  const processTimeSeriesData = () => {
    if (!data || data.length === 0)
      return { labels: [], spam: [], ham: [] };

    // Group predictions by date
    const groupedByDate = {};
    data.forEach((item) => {
      const date = item.date || new Date().toLocaleDateString(); // Use provided date or today's date
      if (!groupedByDate[date]) groupedByDate[date] = { spam: 0, ham: 0 };
      if (item.label === 1) groupedByDate[date].spam += 1; // Increment spam count
      else groupedByDate[date].ham += 1; // Increment legitimate count
    });

    // Sort dates chronologically
    const dates = Object.keys(groupedByDate).sort();

    // Filter dates based on selected time range
    const now = new Date();
    const filtered = dates.filter((dateStr) => {
      const date = new Date(dateStr);
      const diffTime = Math.abs(now - date);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); // Calculate days difference
      if (timeRange === '7days') return diffDays <= 7;
      if (timeRange === '30days') return diffDays <= 30;
      if (timeRange === '90days') return diffDays <= 90;
      return true;
    });

    return {
      labels: filtered,
      spam: filtered.map((d) => groupedByDate[d].spam),
      ham: filtered.map((d) => groupedByDate[d].ham),
    };
  };

  // Process data for the chart
  const timeSeriesData = processTimeSeriesData();

  // Configure line chart data
  const chartData = {
    labels: timeSeriesData.labels, // Date labels for X-axis
    datasets: [
      // Spam line (only show if selectedLabel is 'all' or 'spam')
      selectedLabel !== 'ham' && {
        label: 'Spam Detected',
        data: timeSeriesData.spam,
        borderColor: '#FF6384', // Red line for spam
        backgroundColor: 'rgba(255, 99, 132, 0.1)', // Light red fill under line
        borderWidth: 2,
        tension: 0.4, // Smooth curves
        fill: true, // Fill area under line
        pointRadius: 4, // Size of data points
        pointHoverRadius: 6, // Larger on hover
      },
      // Legitimate line (only show if selectedLabel is 'all' or 'ham')
      selectedLabel !== 'spam' && {
        label: 'Legitimate (Ham)',
        data: timeSeriesData.ham,
        borderColor: '#36A2EB', // Blue line for legitimate
        backgroundColor: 'rgba(54, 162, 235, 0.1)', // Light blue fill under line
        borderWidth: 2,
        tension: 0.4, // Smooth curves
        fill: true, // Fill area under line
        pointRadius: 4, // Size of data points
        pointHoverRadius: 6, // Larger on hover
      },
    ].filter(Boolean), // Remove false values (hidden series)
  };

  // Configure line chart options
  const options = {
    responsive: true,
    maintainAspectRatio: false, // Allow height to be set by container
    interaction: { mode: 'index', intersect: false }, // Show all values at single point
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: { size: 14 },
          padding: 15,
          usePointStyle: true,
        },
      },
      title: {
        display: true,
        text: 'Email Classification Trends Over Time',
        font: { size: 16, weight: 'bold' },
        padding: { bottom: 20 },
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        titleFont: { size: 14 },
        bodyFont: { size: 13 },
        usePointStyle: true,
      },
    },
    scales: {
      // Y-axis configuration (email counts)
      y: {
        beginAtZero: true,
        stacked: false, // Don't stack lines
        ticks: {
          font: { size: 12 },
          padding: 10,
        },
        grid: { color: 'rgba(0, 0, 0, 0.1)' },
        title: {
          display: true,
          text: 'Number of Emails',
          font: { size: 12, weight: 'bold' },
        },
      },
      // X-axis configuration (dates)
      x: {
        ticks: {
          font: { size: 12 },
          maxRotation: 45, // Rotate labels for better readability
          minRotation: 0,
          padding: 8,
          autoSkip: true,
        },
        grid: { color: 'rgba(0, 0, 0, 0.1)' },
        title: {
          display: true,
          text: 'Date',
          font: { size: 12, weight: 'bold' },
        },
      },
    },
    layout: { padding: { top: 10, bottom: 20, left: 10, right: 10 } },
  };

  return (
    <div className="chart-container timeseries-container">
      {/* Time range and series selection controls */}
      <div className="timeseries-controls">
        {/* Time range selector */}
        <div className="control-group">
          <label>Time Range:</label>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="control-select"
          >
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="90days">Last 90 Days</option>
          </select>
        </div>

        {/* Series visibility toggle */}
        <div className="control-group">
          <label>Show:</label>
          <select
            value={selectedLabel}
            onChange={(e) => setSelectedLabel(e.target.value)}
            className="control-select"
          >
            <option value="all">Both Spam & Ham</option>
            <option value="spam">Spam Only</option>
            <option value="ham">Ham Only</option>
          </select>
        </div>
      </div>

      {/* Chart container with responsive height */}
      <div style={{ height: `${chartHeight}px`, width: '100%' }}>
        <Line data={chartData} options={options} />
        {/* Export button */}
        <div className="export-buttons">
          <button
            className="export-btn"
            onClick={() => {
              const chart = document.querySelector('.timeseries-container canvas');
              const link = document.createElement('a');
              link.download = 'time-series-chart.png';
              link.href = chart.toDataURL('image/png');
              link.click();
            }}
          >
            📤 Export Chart (PNG)
          </button>
        </div>
      </div>
    </div>
  );
};

// Main Dashboard
const DataVisualizationDashboard = ({ reportData = [] }) => {
  const [activeTab, setActiveTab] = useState('overview');

  const processData = () => {
    if (!reportData || reportData.length === 0) {
      return {
        spamHam: { spam: 0, ham: 0 },
        confidenceScores: [],
        timeSeries: [],
      };
    }
    const spamCount = reportData.filter((item) => item.label === 1).length;
    const hamCount = reportData.filter((item) => item.label === 0).length;
    const confidenceScores = reportData.map((item) => ({
      score: item.score || 0.5,
      label: item.label,
    }));

    return {
      spamHam: { spam: spamCount, ham: hamCount },
      confidenceScores,
      timeSeries: reportData.map((item) => ({
        ...item,
        date: item.timestamp
          ? item.timestamp.split('T')[0]
          : new Date().toLocaleDateString(),
      })),
    };
  };

  const processedData = processData();

  return (
    <div className="visualization-dashboard">
      <div className="dashboard-header">
        <h2>Analytics Dashboard</h2>
        <p>Interactive visualizations of spam detection model predictions</p>
      </div>

      <div className="dashboard-tabs">
        <button
          className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`tab-button ${activeTab === 'confidence' ? 'active' : ''}`}
          onClick={() => setActiveTab('confidence')}
        >
          Confidence Analysis
        </button>
        <button
          className={`tab-button ${activeTab === 'trends' ? 'active' : ''}`}
          onClick={() => setActiveTab('trends')}
        >
          Trends
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'overview' && (
          <div className="tab-content overview-content">
            <SpamHamPieChart data={processedData.spamHam} />
            <div className="stats-panel">
              <div className="stat-card">
                <h3>Total Scanned</h3>
                <p className="stat-value">
                  {processedData.spamHam.spam + processedData.spamHam.ham}
                </p>
              </div>
              <div className="stat-card spam">
                <h3>Spam Detected</h3>
                <p className="stat-value">{processedData.spamHam.spam}</p>
                <p className="stat-percentage">
                  {(
                    (processedData.spamHam.spam /
                      (processedData.spamHam.spam +
                        processedData.spamHam.ham || 1)) *
                    100
                  ).toFixed(1)}{' '}
                  %
                </p>
              </div>
              <div className="stat-card ham">
                <h3>Legitimate</h3>
                <p className="stat-value">{processedData.spamHam.ham}</p>
                <p className="stat-percentage">
                  {(
                    (processedData.spamHam.ham /
                      (processedData.spamHam.spam +
                        processedData.spamHam.ham || 1)) *
                    100
                  ).toFixed(1)}{' '}
                  %
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'confidence' && (
        <div className="tab-content confidence-content">
          {processedData.confidenceScores.length > 0 ? (
            <>
              {/* Histogram */}
              <ConfidenceHistogramD3 data={processedData.confidenceScores} />

              {/* Confidence Score Range Box */}
                <div className="confidence-header">
                  <div className="confidence-info">
                    <h3>Confidence Score Range</h3>
                    <div className="confidence-scale">
                      <span className="scale-item">
                        <strong>0.0</strong>
                        <br />
                        Legitimate
                      </span>
                      <span className="scale-item">
                        <strong>0.5</strong>
                        <br />
                        Uncertain
                      </span>
                      <span className="scale-item">
                        <strong>1.0</strong>
                        <br />
                        Spam
                      </span>
                    </div>
                  </div>
                  <p className="confidence-hint">
                    Adjust sliders above to filter emails by confidence
                  </p>
                </div>
              </>
            ) : (
              <div className="empty-state">
                <p>No data available for confidence analysis</p>
              </div>
            )}
          </div>
        )}


        {activeTab === 'trends' && (
          <div className="tab-content trends-content">
            {processedData.timeSeries.length > 0 ? (
              <TimeSeriesLineChart data={processedData.timeSeries} />
            ) : (
              <div className="empty-state">
                <p>No data available for trends analysis</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DataVisualizationDashboard;
export { SpamHamPieChart, ConfidenceHistogramD3, TimeSeriesLineChart };
