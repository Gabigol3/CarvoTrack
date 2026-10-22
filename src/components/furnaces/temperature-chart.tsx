"use client";

import {
  Area,
  Line,
  ComposedChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  Legend,
} from "recharts";
import type { TemperatureReading } from "@/types/furnace";

export interface EnhancedTemperatureReading extends TemperatureReading {
  ideal?: number;
}

interface TemperatureChartProps {
  data: EnhancedTemperatureReading[];
  targetTemperature?: number;
}

export function TemperatureChart({ data, targetTemperature }: TemperatureChartProps) {
  return (
    <div className="h-[220px] lg:h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#C86B32" stopOpacity={0.35} />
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
              borderRadius: "12px",
              boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
            }}
            cursor={{ stroke: "#30251C", strokeWidth: 1, strokeDasharray: "4 4" }}
            formatter={(value: any, name: any) => [
              `${Number(value)}°C`,
              name === "ideal" ? "Curva Mestra Ideal" : "Temperatura Real",
            ]}
          />
          <Legend
            verticalAlign="top"
            height={32}
            formatter={(val) => (
              <span className="text-[11px] font-semibold text-texto-secundario">
                {val === "ideal" ? "Curva Mestra Ideal" : "Temperatura Real"}
              </span>
            )}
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
          {/* Curva Mestra Ideal */}
          <Line
            type="monotone"
            dataKey="ideal"
            stroke="#38BDF8"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={false}
            animationDuration={800}
            name="ideal"
          />
          {/* Temperatura Real */}
          <Area
            type="monotone"
            dataKey="temperature"
            stroke="#C86B32"
            strokeWidth={2.5}
            dot={{ r: 3, fill: "#C86B32", stroke: "#1B1915", strokeWidth: 1.5 }}
            activeDot={{ r: 6, fill: "#D99A45", stroke: "#E8E3D9", strokeWidth: 2 }}
            fillOpacity={1}
            fill="url(#colorTemp)"
            animationDuration={1200}
            name="temperature"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
