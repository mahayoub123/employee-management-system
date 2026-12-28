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
      <div className="flex h-64 items-center justify-center px-4 text-center text-sm text-gray-500 sm:h-72">
        No employee department data available.
      </div>
    );
  }

  return (
    <div className="h-64 w-full min-w-0 sm:h-72">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
          <Pie
            data={chartData}
            dataKey="employees"
            nameKey="name"
            cx="50%"
            cy="43%"
            outerRadius="65%"
            innerRadius="38%"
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

          <Legend
            verticalAlign="bottom"
            align="center"
            layout="horizontal"
            iconType="circle"
            iconSize={8}
            wrapperStyle={{
              fontSize: "11px",
              paddingTop: "8px",
              lineHeight: "22px",
              width: "100%",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DepartmentChart;
