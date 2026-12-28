import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { MonthlySalaryAnalytics } from "../../types/dashboard";

interface SalaryChartProps {
  data: MonthlySalaryAnalytics[];
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const SalaryChart = ({ data }: SalaryChartProps) => {
  const chartData = data.map((item) => ({
    month: MONTHS[item.month - 1] ?? String(item.month),
    records: item.records,
  }));

  if (chartData.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center px-4 text-center text-sm text-gray-500 sm:h-72">
        No salary records available.
      </div>
    );
  }

  return (
    <div className="h-64 w-full min-w-0 sm:h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{
            top: 10,
            right: 5,
            left: -22,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />

          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 10 }}
            interval="preserveStartEnd"
            minTickGap={8}
          />

          <YAxis
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 10 }}
            width={35}
          />

          <Tooltip
            formatter={(value) => [`${value} records`, "Salary Records"]}
          />

          <Bar
            dataKey="records"
            fill="#3B82F6"
            radius={[6, 6, 0, 0]}
            maxBarSize={42}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SalaryChart;
