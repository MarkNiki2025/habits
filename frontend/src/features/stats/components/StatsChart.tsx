import type { ApexOptions } from 'apexcharts';
import Chart from 'react-apexcharts';

const options: ApexOptions = {
  chart: { toolbar: { show: false }, foreColor: '#8b89a6' },
  colors: ['#8b73fa'],
  plotOptions: { bar: { borderRadius: 6, columnWidth: '75%' } },
  dataLabels: { enabled: false },
  grid: { show: false },
  xaxis: {
    categories: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'],
    axisBorder: { show: false },
    axisTicks: { show: false },
  },
  yaxis: { show: false, min: 0, max: 100 },
  tooltip: { y: { formatter: (value) => `${value}%` } },
};

export function StatsChart({ values }: { values: number[] }) {
  return <Chart type="bar" height={220} options={options} series={[{ name: 'Виконано', data: values }]} />;
}