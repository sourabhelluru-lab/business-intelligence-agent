import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
  FolderOpen,
  DollarSign,
  Wrench,
  Trophy,
  CheckCircle,
  TrendingUp,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

export const Route = createFileRoute("/reports")({
  component: Reports,
});

type Deal = {
  dealName: string;
  clientName: string;
  owner: string | null;
  dealStatus: string;
  closureProbability: string | null;
  dealValue: number | null;
  closeDate: string | null;
  product: string | null;
};

type WorkOrder = {
  workOrderId: string;
  customerName: string;
  natureOfWork: string | null;
  executionStatus: string | null;
  engineer: string | null;
  startDate: string | null;
  endDate: string | null;
};

type ApiResponse = {
  deals: Deal[];
  workOrders: WorkOrder[];
};

function currency(value: number) {
  if (value >= 1_000_000_000)
    return `$${(value / 1_000_000_000).toFixed(2)}B`;

  if (value >= 1_000_000)
    return `$${(value / 1_000_000).toFixed(2)}M`;

  return `$${value.toLocaleString()}`;
}

function Reports() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<ApiResponse | null>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/reports");
      const json = await res.json();
      setData(json);
      setLoading(false);
    }

    load();
  }, []);

  const analytics = useMemo(() => {
    if (!data) return null;

    const totalDeals = data.deals.length;
    const totalOrders = data.workOrders.length;

    const openDeals = data.deals.filter((d) =>
      d.dealStatus.toLowerCase().includes("open"),
    ).length;

    const completedOrders = data.workOrders.filter((w) =>
      (w.executionStatus ?? "").toLowerCase().includes("complete"),
    ).length;

    const revenue = data.deals.reduce(
      (sum, d) => sum + (d.dealValue ?? 0),
      0,
    );

    const owners: Record<string, number> = {};

    data.deals.forEach((d) => {
      const owner = d.owner ?? "Unknown";
      owners[owner] = (owners[owner] ?? 0) + (d.dealValue ?? 0);
    });

    const ownerData = Object.entries(owners)
      .map(([owner, value]) => ({
        owner,
        value,
      }))
      .sort((a, b) => b.value - a.value);

    const topOwner = ownerData[0];

    const biggestDeals = [...data.deals]
      .sort((a, b) => (b.dealValue ?? 0) - (a.dealValue ?? 0))
      .slice(0, 5);

    return {
      totalDeals,
      totalOrders,
      openDeals,
      completedOrders,
      revenue,
      ownerData,
      topOwner,
      biggestDeals,
    };
  }, [data]);

  if (loading || !analytics) {
    return (
      <div className="flex h-screen items-center justify-center text-xl">
        Loading Dashboard...
      </div>
    );
  }

  const cardStyle =
    "rounded-3xl p-6 shadow-xl border border-white/10 bg-gradient-to-br";

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">

      <div className="mb-10 flex items-center justify-between">

        <div>

          <h1 className="text-5xl font-bold">
            Business Intelligence Dashboard
          </h1>

          <p className="mt-2 text-slate-400">
            Live Monday.com Analytics
          </p>

        </div>

        <TrendingUp size={55} className="text-cyan-400" />

      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

        <motion.div
          whileHover={{ scale: 1.04 }}
          className={`${cardStyle} from-blue-600 to-cyan-500`}
        >
          <Briefcase size={40} />

          <p className="mt-6 text-lg">
            Total Deals
          </p>

          <h2 className="mt-3 text-5xl font-bold">
            {analytics.totalDeals}
          </h2>

        </motion.div>

        <motion.div
          whileHover={{ scale: 1.04 }}
          className={`${cardStyle} from-orange-500 to-red-500`}
        >
          <FolderOpen size={40} />

          <p className="mt-6 text-lg">
            Open Deals
          </p>

          <h2 className="mt-3 text-5xl font-bold">
            {analytics.openDeals}
          </h2>

        </motion.div>

        <motion.div
          whileHover={{ scale: 1.04 }}
          className={`${cardStyle} from-green-500 to-emerald-600`}
        >
          <DollarSign size={40} />

          <p className="mt-6 text-lg">
            Revenue
          </p>

          <h2 className="mt-3 text-4xl font-bold">
            {currency(analytics.revenue)}
          </h2>

        </motion.div>

        <motion.div
          whileHover={{ scale: 1.04 }}
          className={`${cardStyle} from-violet-600 to-purple-700`}
        >
          <Wrench size={40} />

          <p className="mt-6 text-lg">
            Work Orders
          </p>

          <h2 className="mt-3 text-5xl font-bold">
            {analytics.totalOrders}
          </h2>

        </motion.div>

        <motion.div
          whileHover={{ scale: 1.04 }}
          className={`${cardStyle} from-green-700 to-lime-600`}
        >
          <CheckCircle size={40} />

          <p className="mt-6 text-lg">
            Completed
          </p>

          <h2 className="mt-3 text-5xl font-bold">
            {analytics.completedOrders}
          </h2>

        </motion.div>

        <motion.div
          whileHover={{ scale: 1.04 }}
          className={`${cardStyle} from-yellow-500 to-amber-600`}
        >
          <Trophy size={40} />

          <p className="mt-6 text-lg">
            Top Owner
          </p>

          <h2 className="mt-3 text-3xl font-bold">
            {analytics.topOwner?.owner}
          </h2>

          <p className="mt-2 text-sm opacity-80">
            {currency(analytics.topOwner?.value ?? 0)}
          </p>

        </motion.div>
      </div>

      <div className="mt-10 grid gap-8 xl:grid-cols-2">

        <div className="rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-xl">

          <h2 className="mb-6 text-2xl font-bold">
            Revenue by Owner
          </h2>

          <ResponsiveContainer width="100%" height={320}>

            <BarChart data={analytics.ownerData}>

              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="owner" />

              <YAxis />

              <Tooltip />

              <Bar
                dataKey="value"
                radius={[8, 8, 0, 0]}
                fill="#38bdf8"
              />

            </BarChart>

          </ResponsiveContainer>

        </div>

        <div className="rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-xl">

          <h2 className="mb-6 text-2xl font-bold">
            🏆 Top Owners
          </h2>

          <div className="space-y-4">

            {analytics.ownerData.slice(0, 5).map((owner, index) => (

              <div
                key={owner.owner}
                className="flex items-center justify-between rounded-xl bg-slate-800 p-4 transition hover:bg-slate-700"
              >

                <div className="flex items-center gap-4">

                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-500 font-bold text-black">

                    {index + 1}

                  </div>

                  <div>

                    <p className="font-semibold">
                      {owner.owner}
                    </p>

                    <p className="text-sm text-slate-400">
                      Deal Owner
                    </p>

                  </div>

                </div>

                <p className="font-bold text-green-400">
                  {currency(owner.value)}
                </p>

              </div>

            ))}

          </div>

        </div>

      </div>

      <div className="mt-10 grid gap-8 xl:grid-cols-2">

        <div className="rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-xl">

          <h2 className="mb-6 text-2xl font-bold">
            💰 Highest Value Deals
          </h2>

          <div className="space-y-4">

            {analytics.biggestDeals.map((deal) => (

              <div
                key={deal.dealName}
                className="flex items-center justify-between rounded-xl bg-slate-800 p-4 transition hover:bg-slate-700"
              >

                <div>

                  <p className="font-semibold">
                    {deal.dealName}
                  </p>

                  <p className="text-sm text-slate-400">
                    {deal.clientName}
                  </p>

                </div>

                <p className="font-bold text-green-400">
                  {currency(deal.dealValue ?? 0)}
                </p>

              </div>

            ))}

          </div>

        </div>

        <div className="rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-xl">

          <h2 className="mb-6 text-2xl font-bold">
            🤖 Executive Insights
          </h2>

          <div className="space-y-5 text-slate-300">

            <div className="rounded-xl bg-slate-800 p-4">
              📈 Total revenue currently stands at{" "}
              <span className="font-bold text-green-400">
                {currency(analytics.revenue)}
              </span>.
            </div>

            <div className="rounded-xl bg-slate-800 p-4">
              👑 Highest performing owner is{" "}
              <span className="font-bold text-cyan-400">
                {analytics.topOwner?.owner}
              </span>.
            </div>

            <div className="rounded-xl bg-slate-800 p-4">
              📂 There are{" "}
              <span className="font-bold text-orange-400">
                {analytics.openDeals}
              </span>{" "}
              deals still open.
            </div>

            <div className="rounded-xl bg-slate-800 p-4">
              🛠 Completed work orders:{" "}
              <span className="font-bold text-lime-400">
                {analytics.completedOrders}
              </span>{" "}
              out of{" "}
              <span className="font-bold">
                {analytics.totalOrders}
              </span>.
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}        