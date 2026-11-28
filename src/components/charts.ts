/** Built with anti gravity By Vishnu Prasad */
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip
} from 'chart.js';
import { CITIES } from '../data/cities';
import type { AppState } from '../types';
import { computeMetrics } from '../services/airQuality';
import { getRequiredElement } from '../utils/dom';

Chart.register(
  BarController,
  BarElement,
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Filler,
  Legend,
  Tooltip
);

let benchmarkChart: Chart<'bar', number[], string> | null = null;
let diurnalChart: Chart<'line', number[], string> | null = null;

export interface TimelineWindowSummary {
  readonly safestLabel: string;
  readonly safestPm: number;
  readonly peakLabel: string;
  readonly peakPm: number;
}

export function getTimelineSeries(state: AppState): {
  labels: string[];
  outdoorSeries: number[];
  indoorSeries: number[];
  summary: TimelineWindowSummary;
} {
  const m = computeMetrics(state);
  const city = CITIES[state.cityId] ?? CITIES.delhi;
  const labels = state.liveHourlyLabels ?? ['12 AM', '3 AM', '6 AM', '9 AM', '12 PM', '3 PM', '6 PM', '9 PM'];
  const multipliers = [1.22, 1.28, city.peakHourFactor, 1.18, 0.78, city.middayFactor, 1.05, 1.25];
  const outdoorSeries = state.liveHourlyPm25 ?? multipliers.map(f => Math.round(m.outdoorPm * f));
  const indoorSeries = labels.map(() => m.indoorPm);

  let minIdx = 0;
  let maxIdx = 0;
  outdoorSeries.forEach((val, idx) => {
    if (val < (outdoorSeries[minIdx] ?? val)) minIdx = idx;
    if (val > (outdoorSeries[maxIdx] ?? val)) maxIdx = idx;
  });

  return {
    labels,
    outdoorSeries,
    indoorSeries,
    summary: {
      safestLabel: labels[minIdx] ?? '2:00 PM',
      safestPm: outdoorSeries[minIdx] ?? m.outdoorPm,
      peakLabel: labels[maxIdx] ?? '7:00 AM',
      peakPm: outdoorSeries[maxIdx] ?? m.outdoorPm
    }
  };
}

export function renderCharts(state: AppState): TimelineWindowSummary {
  const m = computeMetrics(state);
  const ctx1 = getRequiredElement<HTMLCanvasElement>('benchmarkChart').getContext('2d');
  if (ctx1) {
    const barData = [15, 60, m.indoorPm, m.outdoorPm];
    const barColors = ['#10b981', '#84cc16', '#0284c7', m.outdoorMeta.color];

    if (benchmarkChart) {
      const ds = benchmarkChart.data.datasets[0];
      if (ds) {
        ds.data = barData;
        ds.backgroundColor = barColors;
      }
      benchmarkChart.update();
    } else {
      benchmarkChart = new Chart<'bar', number[], string>(ctx1, {
        type: 'bar',
        data: {
          labels: ['WHO Safe', 'India Limit', 'Your Home', 'Outside'],
          datasets: [{ label: 'PM2.5 (µg/m³)', data: barData, backgroundColor: barColors, borderRadius: 8 }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: {
              beginAtZero: true,
              title: { display: true, text: 'PM2.5 (µg/m³)' }
            }
          }
        }
      });
    }
  }

  const timeline = getTimelineSeries(state);
  const ctx2 = getRequiredElement<HTMLCanvasElement>('diurnalChart').getContext('2d');
  if (ctx2) {
    if (diurnalChart) {
      diurnalChart.data.labels = timeline.labels;
      const ds0 = diurnalChart.data.datasets[0];
      const ds1 = diurnalChart.data.datasets[1];
      if (ds0) ds0.data = timeline.outdoorSeries;
      if (ds1) ds1.data = timeline.indoorSeries;
      diurnalChart.update();
    } else {
      diurnalChart = new Chart<'line', number[], string>(ctx2, {
        type: 'line',
        data: {
          labels: timeline.labels,
          datasets: [
            {
              label: 'Outside PM2.5',
              data: timeline.outdoorSeries,
              borderColor: '#e11d48',
              backgroundColor: 'rgba(225, 29, 72, 0.1)',
              fill: true,
              tension: 0.35
            },
            {
              label: 'Inside Your Home',
              data: timeline.indoorSeries,
              borderColor: '#059669',
              borderDash: [5, 5],
              tension: 0.2
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom' } },
          scales: {
            y: {
              beginAtZero: true,
              title: { display: true, text: 'µg/m³' }
            }
          }
        }
      });
    }
  }

  return timeline.summary;
}
