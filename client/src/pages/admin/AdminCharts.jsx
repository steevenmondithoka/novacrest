import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const Panel = ({ children, className = "" }) => (
  <div
    className={`rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm ${className}`}
  >
    {children}
  </div>
);

export default function Chart({
  title,
  data,
  x,
  fill = "#18181b",
  type = "bar",
}) {
  return (
    <Panel>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-xl font-semibold text-zinc-950">{title}</h3>
        <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
          12-Month Trend
        </span>
      </div>
      <div className="h-64">
        <ResponsiveContainer>
          {type === "area" ? (
            <AreaChart data={data}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e4e4e7"
              />
              <XAxis
                dataKey={x}
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                allowDecimals={false}
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e4e4e7",
                  fontSize: "12px",
                }}
              />
              <Area
                type="monotone"
                dataKey="count"
                stroke={fill}
                strokeWidth={2.5}
                fill={fill}
                fillOpacity={0.12}
              />
            </AreaChart>
          ) : (
            <BarChart data={data}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e4e4e7"
              />
              <XAxis
                dataKey={x}
                fontSize={11}
                tickLine={false}
                axisLine={false}
                interval={0}
                angle={x === "opportunity" ? -18 : 0}
                height={x === "opportunity" ? 60 : 30}
              />
              <YAxis
                allowDecimals={false}
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: "rgba(24,24,27,0.04)" }}
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e4e4e7",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="count" fill={fill} radius={[8, 8, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}
