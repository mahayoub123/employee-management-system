import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

import type { DepartmentAnalytics } from "../../types/dashboard";

interface DepartmentChartProps {
  data: DepartmentAnalytics[];
}

const COLORS = [
  "#3B82F6",
  "#8B5CF6",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#06B6D4",
  "#EC4899",
];

const DepartmentChart = ({ data }: DepartmentChartProps) => {
  const chartData = data
    .filter((department) => department.totalEmployees > 0)
    .map((department) => ({
      name: department.name,
      employees: department.totalEmployees,
    }));

  if (chartData.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center text-sm text-gray-500">
        No employee department data available.
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            dataKey="employees"
            nameKey="name"
            cx="50%"
            cy="45%"
            outerRadius={90}
            innerRadius={48}
            paddingAngle={3}
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`${entry.name}-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>

          <Tooltip formatter={(value) => [`${value} employees`, "Employees"]} />

          <Legend verticalAlign="bottom" height={36} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DepartmentChart;
