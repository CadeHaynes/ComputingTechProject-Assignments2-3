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

// Chart 1: Spam/Ham Distribution Pie Chart
const SpamHamPieChart = ({ data }) => {
  const chartData = {
    labels: ['Spam', 'Ham (Legitimate)'],
    datasets: [
      {
        label: 'Classification Distribution',
        data: [data.spam, data.ham],
        backgroundColor: ['#FF6384', '#36A2EB'],
        borderColor: ['#FF4563', '#1165a4ff'],
        borderWidth: 2,
        hoverOffset: 4,
        hoverBackgroundColor: function(context) {
          // When hovering over red (index 0), keep red and lighten blue (index 1)
          if (context.dataIndex === 0) {
            return ['#fa426aff', '#d2e6f5ff'];
          }
          // When hovering over blue (index 1), lighten blue and dim red
          return ['#faccd8ff', '#179af0ff'];
        },
      },
    ],
  };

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
      tooltip: {
        callbacks: {
          label: function (context) {
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const value = context.parsed;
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
    </div>
  );
};

// Chart 2: Confidence Score Histogram with D3.js
const ConfidenceHistogramD3 = ({ data }) => {
  const svgRef = useRef();
  const containerRef = useRef();
  const [filteredData, setFilteredData] = useState(data);
  const [minScore, setMinScore] = useState(0);
  const [maxScore, setMaxScore] = useState(1);
  const [dimensions, setDimensions] = useState({ width: 700, height: 400 });

  // Handle window resize to make histogram responsive
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.offsetWidth;
        // Calculate responsive dimensions with padding
        const width = Math.max(containerWidth - 60, 300); // Min 300px width
        const height = Math.min(width * 0.6, 500); // Aspect ratio 1:0.6, max 500px
        setDimensions({ width, height });
      }
    };

    // Initial sizing
    handleResize();

    // Listen for window resize
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!svgRef.current || !data) return;

    // Filter data based on score range
    const filtered = data.filter(d => d.score >= minScore && d.score <= maxScore);
    setFilteredData(filtered);

    const margin = { top: 20, right: 30, bottom: 30, left: 60 };
    const width = dimensions.width - margin.left - margin.right;
    const height = dimensions.height - margin.top - margin.bottom;

    // Create bins for histogram
    const bins = d3.bin().domain([0, 1]).thresholds(15)(filtered.map(d => d.score));

    // Clear previous SVG
    d3.select(svgRef.current).selectAll("*").remove();

    // Create SVG
    const svg = d3
      .select(svgRef.current)
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const xScale = d3.scaleLinear().domain([0, 1]).range([0, width]);
    const maxBinLength = d3.max(bins, d => d.length) || 1; // Default to 1 if no data
    const yScale = d3
      .scaleLinear()
      .domain([0, maxBinLength])
      .range([height, 0]);

    // Bars
    // Safe fallback for empty bins:
    let binsToUse = bins;
    if (!binsToUse || binsToUse.length === 0) {
      const step = 0.1;
      binsToUse = d3.range(0, 1, step).map(x0 => ({
        x0,
        x1: x0 + step,
        length: 0, // zero height — visually keeps structure but no “fake” data
      }));
    }

    // ensure yScale matches current data
    const maxCount = d3.max(binsToUse, d => d.length) || 1;
    yScale.domain([0, maxCount]);

    // (re)draw bars using join pattern (no declarations mid-chain)
    const barsSel = svg
      .selectAll('rect.bar')
      .data(binsToUse, d => d.x0);

    barsSel.join(
      enter => enter
        .append('rect')
        .attr('class', 'bar')
        .attr('x', d => xScale(d.x0))
        .attr('width', d => Math.max(0, xScale(d.x1) - xScale(d.x0) - 1))
        .attr('y', height)
        .attr('height', 0)
        .style('fill', d => {
          // manual gradient: blue -> light blue -> red
          const t = d.x0;
          if (t < 0.33) return '#aed992ff';
          if (t < 0.66) return '#36A2EB';
          return '#f5576c';
        })
        .style('opacity', 0.85)
        .transition()
        .duration(700)
        .attr('y', d => yScale(d.length))
        .attr('height', d => height - yScale(d.length)),
      update => update
        .transition()
        .duration(700)
        .attr('x', d => xScale(d.x0))
        .attr('width', d => Math.max(0, xScale(d.x1) - xScale(d.x0) - 1))
        .attr('y', d => yScale(d.length))
        .attr('height', d => height - yScale(d.length)),
      exit => exit
        .transition()
        .duration(500)
        .attr('y', height)
        .attr('height', 0)
        .remove()
    );

    // hover effects (bind to current bars)
    svg.selectAll('rect.bar')
      .on('mouseover', function () {
        d3.select(this)
          .transition().duration(150)
          .style('opacity', 1)
          .style('stroke', '#2c3e50')
          .style('stroke-width', 1.5);
      })
      .on('mouseout', function () {
        d3.select(this)
          .transition().duration(150)
          .style('opacity', 0.85)
          .style('stroke', 'none');
      });

    // tooltips: remove old titles, then add new ones
    svg.selectAll('rect.bar').select('title').remove();
    svg.selectAll('rect.bar')
      .append('title')
      .text(d => `Score: ${d.x0.toFixed(2)}-${d.x1.toFixed(2)}\nCount: ${d.length}`);

    // X Axis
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

    // Y Axis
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

    // Title
    svg
      .append('text')
      .attr('x', width / 2)
      .attr('y', -5)
      .style('text-anchor', 'middle')
      .style('font-size', '16px')
      .style('font-weight', 'bold')
      .text('Prediction Confidence Score Distribution');
  }, [minScore, maxScore, data, dimensions]);

  const handleFilterChange = () => {
    // Filtering is handled by the useEffect dependency
  };

  return (
    <div ref={containerRef} className="chart-container histogram-container">
      <div className="filter-controls">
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
        <div className="filter-info">
          Showing {filteredData.length} of {data.length} predictions
        </div>
      </div>
      <svg ref={svgRef}></svg>
    </div>
  );
};

// Chart 3: Time Series Line Chart with Zoom and Filtering
const TimeSeriesLineChart = ({ data }) => {
  const [timeRange, setTimeRange] = useState('7days');
  const [selectedLabel, setSelectedLabel] = useState('all');
  const [chartHeight, setChartHeight] = useState(400);

  // Handle responsive height
  useEffect(() => {
    const updateHeight = () => {
      const height = window.innerWidth < 768 ? 300 : 400;
      setChartHeight(height);
    };

    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, []);

  // Process time series data
  const processTimeSeriesData = () => {
    if (!data || data.length === 0) return { labels: [], spam: [], ham: [] };

    // Group data by date
    const groupedByDate = {};
    data.forEach(item => {
      const date = item.date || new Date().toLocaleDateString();
      if (!groupedByDate[date]) {
        groupedByDate[date] = { spam: 0, ham: 0 };
      }
      if (item.label === 1) {
        groupedByDate[date].spam += 1;
      } else {
        groupedByDate[date].ham += 1;
      }
    });

    const dates = Object.keys(groupedByDate).sort();

    // Filter based on time range
    const now = new Date();
    const filtered = dates.filter(dateStr => {
      const date = new Date(dateStr);
      const diffTime = Math.abs(now - date);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (timeRange === '7days') return diffDays <= 7;
      if (timeRange === '30days') return diffDays <= 30;
      if (timeRange === '90days') return diffDays <= 90;
      return true;
    });

    return {
      labels: filtered,
      spam: filtered.map(d => groupedByDate[d].spam),
      ham: filtered.map(d => groupedByDate[d].ham),
    };
  };

  const timeSeriesData = processTimeSeriesData();

  const chartData = {
    labels: timeSeriesData.labels,
    datasets: [
      selectedLabel !== 'ham' && {
        label: 'Spam Detected',
        data: timeSeriesData.spam,
        borderColor: '#FF6384',
        backgroundColor: 'rgba(255, 99, 132, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      selectedLabel !== 'spam' && {
        label: 'Legitimate (Ham)',
        data: timeSeriesData.ham,
        borderColor: '#36A2EB',
        backgroundColor: 'rgba(54, 162, 235, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ].filter(Boolean),
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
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
        padding: { bottom: 20 }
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
      y: {
        beginAtZero: true,
        stacked: false,
        ticks: {
          font: { size: 12 },
          padding: 10,
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        title: {
          display: true,
          text: 'Number of Emails',
          font: { size: 12, weight: 'bold' }
        }
      },
      x: {
        ticks: {
          font: { size: 12 },
          maxRotation: 45,
          minRotation: 45,
          padding: 10,
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        title: {
          display: true,
          text: 'Date',
          font: { size: 12, weight: 'bold' }
        },
      },
    },
    layout: {
      padding: {
        top: 10,
        bottom: 20,
        left: 10,
        right: 10
      }
    }
  };

  return (
    <div className="chart-container timeseries-container">
      <div className="timeseries-controls">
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
      <div style={{ height: `${chartHeight}px`, width: '100%' }}>
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
};

// Main Dashboard Component
const DataVisualizationDashboard = ({ reportData = [] }) => {
  const [activeTab, setActiveTab] = useState('overview');

  // Process data for visualizations
  const processData = () => {
    if (!reportData || reportData.length === 0) {
      return {
        spamHam: { spam: 0, ham: 0 },
        confidenceScores: [],
        timeSeries: [],
      };
    }

    const spamCount = reportData.filter(item => item.label === 1).length;
    const hamCount = reportData.filter(item => item.label === 0).length;
    const confidenceScores = reportData.map(item => ({
      score: item.score || 0.5,
      label: item.label,
    }));

    return {
      spamHam: { spam: spamCount, ham: hamCount },
      confidenceScores,
      timeSeries: reportData.map(item => ({
        ...item,
        date: item.timestamp ? item.timestamp.split('T')[0] : new Date().toLocaleDateString(),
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
                      (processedData.spamHam.spam + processedData.spamHam.ham || 1)) *
                    100
                  ).toFixed(1)}
                  %
                </p>
              </div>
              <div className="stat-card ham">
                <h3>Legitimate</h3>
                <p className="stat-value">{processedData.spamHam.ham}</p>
                <p className="stat-percentage">
                  {(
                    (processedData.spamHam.ham /
                      (processedData.spamHam.spam + processedData.spamHam.ham || 1)) *
                    100
                  ).toFixed(1)}
                  %
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'confidence' && (
          <div className="tab-content confidence-content">
            {processedData.confidenceScores.length > 0 ? (
              <ConfidenceHistogramD3 data={processedData.confidenceScores} />
            ) : (
              <div className="empty-state">
                <p>No data available for confidence analysis</p>
              </div>
            )}
            <div className="confidence-header">
              <div className="confidence-info">
                <h3>Confidence Score Range</h3>
                <div className="confidence-scale">
                  <span className="scale-item"><strong>0.0</strong><br/>Legitimate</span>
                  <span className="scale-item"><strong>0.5</strong><br/>Uncertain</span>
                  <span className="scale-item"><strong>1.0</strong><br/>Spam</span>
                </div>
              </div>
              <p className="confidence-hint">Adjust sliders above to filter emails by confidence</p>
            </div>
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
