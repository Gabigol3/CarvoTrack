"use client";

import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine } from "recharts";
import type { TemperatureReading } from "@/types/furnace";

interface TemperatureChartProps {
  data: TemperatureReading[];
  targetTemperature?: number;
}

export function TemperatureChart({ data, targetTemperature }: TemperatureChartProps) {
  return (
    <div className="h-[220px] lg:h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#C86B32" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#C86B32" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#242019" />
          <XAxis
            dataKey="time"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#918B82", fontSize: 11 }}
            dy={10}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#918B82", fontSize: 11 }}
            tickFormatter={(val) => `${val}°`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1B1915",
              borderColor: "#30251C",
              color: "#E8E3D9",
              borderRadius: "8px",
            }}
            itemStyle={{ color: "#C86B32", fontWeight: "bold" }}
            cursor={{ stroke: "#30251C", strokeWidth: 1, strokeDasharray: "4 4" }}
            formatter={(value: unknown) => [`${Number(value)}°C`, "Temperatura"]}
          />
          {targetTemperature && (
            <ReferenceLine
              y={targetTemperature}
              stroke="#D99A45"
              strokeDasharray="6 4"
              label={{
                value: `Meta ${targetTemperature}°C`,
                fill: "#D99A45",
                fontSize: 10,
                position: "insideTopRight",
              }}
            />
          )}
          <Area
            type="monotone"
            dataKey="temperature"
            stroke="#C86B32"
            strokeWidth={2.5}
            dot={{ r: 3, fill: "#C86B32", stroke: "#1B1915", strokeWidth: 1.5 }}
            activeDot={{ r: 5.5, fill: "#D99A45", stroke: "#E8E3D9", strokeWidth: 2 }}
            fillOpacity={1}
            fill="url(#colorTemp)"
            animationDuration={1200}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
