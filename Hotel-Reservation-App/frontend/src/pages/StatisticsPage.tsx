import { useEffect, useState } from "react";
import { api, authHeader, getErrorMessage } from "../api";

type Statistics = {
  totalReservations: number;
  cancelledReservations: number;
  availableRooms: number;
  occupancyRate: number;
  revenue: number;
};

// Small outline icons (SVG paths)
const icons = {
  calendar:
    "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  home: "M3 12l9-9 9 9M5 10v10a1 1 0 001 1h4v-6h4v6h4a1 1 0 001-1V10",
  chart:
    "M11 3.055A9 9 0 1020.945 13H11V3.055zM20.488 9H15V3.512A9.025 9.025 0 0120.488 9z",
};

function Icon({ path }: { path: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d={path} />
    </svg>
  );
}

function StatCard({
  title,
  value,
  note,
  color,
  icon,
}: {
  title: string;
  value: string | number;
  note: string;
  color: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 transition hover:shadow-md">
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${color}`}
      >
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="mt-1 text-3xl font-bold text-slate-800">{value}</p>
        <p className="mt-1 text-xs text-slate-400">{note}</p>
      </div>
    </div>
  );
}

function OccupancyRing({ percent }: { percent: number }) {
  const radius = 52;
  const circle = 2 * Math.PI * radius;
  const filled = (circle * percent) / 100;

  return (
    <div className="relative h-40 w-40">
      <svg viewBox="0 0 120 120" className="h-40 w-40 -rotate-90">
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="12"
        />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="#7c3aed"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circle}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-slate-800">{percent}%</span>
        <span className="text-xs text-slate-500">occupied</span>
      </div>
    </div>
  );
}

function StatisticsPage() {
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/admin/statistics", authHeader())
      .then((response) => setStatistics(response.data.statistics))
      .catch((error) => setError(getErrorMessage(error)));
  }, []);

  if (error) {
    return (
      <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
        {error}
      </p>
    );
  }

  if (!statistics) {
    return <p className="text-slate-500">Loading statistics...</p>;
  }

  const total = statistics.totalReservations;
  const cancelled = statistics.cancelledReservations;
  const active = total - cancelled;
  const activePercent = total === 0 ? 0 : Math.round((active / total) * 100);
  const occupancy = Math.round(statistics.occupancyRate);
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Statistics</h1>
          <p className="mt-1 text-slate-500">An overview of the hotel.</p>
        </div>
        <span className="w-fit rounded-full bg-white px-4 py-1.5 text-sm text-slate-600 shadow-sm ring-1 ring-slate-100">
          {today}
        </span>
      </div>

      {/* Number cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Revenue"
          value={`${statistics.revenue.toLocaleString("fi-FI")} €`}
          note="Total of confirmed bookings"
          color="bg-green-100 text-green-700"
          icon={<span className="text-xl font-bold">€</span>}
        />
        <StatCard
          title="Reservations"
          value={total}
          note="All bookings ever made"
          color="bg-blue-100 text-blue-700"
          icon={<Icon path={icons.calendar} />}
        />
        <StatCard
          title="Available rooms"
          value={statistics.availableRooms}
          note="Rooms that can be booked"
          color="bg-amber-100 text-amber-700"
          icon={<Icon path={icons.home} />}
        />
        <StatCard
          title="Occupancy today"
          value={`${occupancy} %`}
          note="Rooms with a guest today"
          color="bg-violet-100 text-violet-700"
          icon={<Icon path={icons.chart} />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Active vs cancelled */}
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-800">
            Reservation status
          </h2>
          <p className="text-sm text-slate-500">
            Active and cancelled bookings
          </p>

          <div className="mt-6 flex h-4 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="bg-blue-600"
              style={{ width: `${activePercent}%` }}
            />
            <div
              className="bg-red-400"
              style={{ width: `${total === 0 ? 0 : 100 - activePercent}%` }}
            />
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-blue-50 p-4">
              <div className="flex items-center gap-2 text-sm text-blue-700">
                <span className="h-3 w-3 rounded-full bg-blue-600" />
                Active
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-800">{active}</p>
              <p className="text-xs text-slate-500">
                {activePercent}% of all bookings
              </p>
            </div>
            <div className="rounded-xl bg-red-50 p-4">
              <div className="flex items-center gap-2 text-sm text-red-700">
                <span className="h-3 w-3 rounded-full bg-red-400" />
                Cancelled
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-800">
                {cancelled}
              </p>
              <p className="text-xs text-slate-500">
                {total === 0 ? 0 : 100 - activePercent}% of all bookings
              </p>
            </div>
          </div>
        </div>

        {/* Occupancy ring */}
        <div className="flex flex-col items-center rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
          <h2 className="self-start text-lg font-semibold text-slate-800">
            Occupancy today
          </h2>
          <p className="self-start text-sm text-slate-500">
            Rooms with a guest staying today
          </p>
          <div className="mt-4">
            <OccupancyRing percent={occupancy} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default StatisticsPage;
