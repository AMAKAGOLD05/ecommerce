"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency } from "@/lib/utils";

export function RevenueChart({
  data,
}: {
  data: { _id: string; revenue: number; orders: number }[];
}) {
  const [range, setRange] = useState("30");
  const chart = data.map((d) => ({
    date: d._id,
    revenue: d.revenue,
    orders: d.orders,
  }));
  const revenue = chart.reduce((s, d) => s + d.revenue, 0);
  const orders = chart.reduce((s, d) => s + d.orders, 0);
  const aov = orders ? revenue / orders : 0;

  return (
    <div className="rounded-2xl border bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Revenue</h2>
          <p className="text-sm text-muted-foreground">
            {formatCurrency(revenue)} · {orders} orders · AOV {formatCurrency(aov)}
          </p>
        </div>
        <div className="flex gap-2">
          {[
            ["7", "7 Days"],
            ["30", "30 Days"],
            ["90", "3 Months"],
            ["365", "12 Months"],
          ].map(([v, l]) => (
            <a
              key={v}
              href={`/admin?days=${v}`}
              className={`rounded-full px-3 py-1 text-xs ${range === v ? "bg-primary text-white" : "border"}`}
              onClick={() => setRange(v)}
            >
              {l}
            </a>
          ))}
        </div>
      </div>
      <div className="mt-6 h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chart}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" hide />
            <YAxis />
            <Tooltip />
            <Area type="monotone" dataKey="revenue" stroke="#171412" fill="#efeae3" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
