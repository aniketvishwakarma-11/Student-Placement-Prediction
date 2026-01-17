"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

type ChartPoint = {
  index: number;
  date: string;
  time: string;
  probability: number;
};

export default function PredictionHistoryChart({
  data,
}: {
  data: ChartPoint[];
}) {
  if (!data || data.length === 0) return null;

  return (
    <div className="w-full h-[320px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 50 }}
        >
          <CartesianGrid strokeDasharray="3 3" offset={30} />

          {/* ✅ X AXIS — UNIQUE INDEX */}
          <XAxis
            dataKey="index"
            interval={0}
            tick={({ x, y, payload }) => {
              const point = data[payload.value];
              if (!point) return null;

              return (
                <g transform={`translate(${x},${y})`}>
                  <text
                    x={0}
                    y={0}
                    dy={12}
                    textAnchor="middle"
                    fontSize={11}
                    fill="#475569"
                  >
                    {point.date}
                  </text>
                  <text
                    x={0}
                    y={0}
                    dy={26}
                    textAnchor="middle"
                    fontSize={10}
                    fill="#94a3b8"
                  >
                    {point.time}
                  </text>
                </g>
              );
            }}
          />

          {/* ✅ Y AXIS */}
          <YAxis
            domain={[0, 100]}
            tickFormatter={(v) => `${v}%`}
          />

          {/* ✅ TOOLTIP — ALWAYS CHANGES CORRECTLY */}
          <Tooltip
            content={({ payload }) => {
              if (!payload || payload.length === 0) return null;

              const p = payload[0].payload;

              return (
                <div className="bg-white border rounded-lg px-3 py-2 shadow text-sm">
                  <p className="font-medium">{p.date}</p>
                  <p className="text-slate-500">{p.time}</p>
                  <p className="mt-1 font-semibold text-indigo-600">
                    Probability: {p.probability}%
                  </p>
                </div>
              );
            }}
          />

          <Line
            type="monotone"
            dataKey="probability"
            stroke="#4f46e5"
            strokeWidth={3}
            dot={{ r: 5 }}
            activeDot={{ r: 7 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}