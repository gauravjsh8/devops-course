import { useEffect, useState } from "react";
import { api, authHeader, getErrorMessage } from "../api";
import type { Reservation } from "../types";
import CreateReservationForm from "./CreateReservationForm";

// For staff, the backend also sends the customer's name and email
type StaffReservation = Omit<Reservation, "customer"> & {
  customer?: { name: string; email: string };
};

const PAGE_SIZE = 10;

// The four filter cards at the top
const filterCards = [
  {
    key: "all",
    label: "All bookings",
    icon: "M4 6h16M4 12h16M4 18h10",
    iconStyle: "bg-blue-100 text-blue-600",
    activeStyle: "ring-2 ring-blue-500 bg-blue-50/60",
  },
  {
    key: "confirmed",
    label: "Confirmed",
    icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
    iconStyle: "bg-green-100 text-green-600",
    activeStyle: "ring-2 ring-green-500 bg-green-50/60",
  },
  {
    key: "cancelled",
    label: "Cancelled",
    icon: "M15 9l-6 6m0-6l6 6m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
    iconStyle: "bg-red-100 text-red-600",
    activeStyle: "ring-2 ring-red-500 bg-red-50/60",
  },
  {
    key: "completed",
    label: "Completed",
    icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
    iconStyle: "bg-slate-200 text-slate-600",
    activeStyle: "ring-2 ring-slate-500 bg-slate-50",
  },
];

const avatarColors = [
  "bg-blue-100 text-blue-700",
  "bg-violet-100 text-violet-700",
  "bg-amber-100 text-amber-700",
  "bg-emerald-100 text-emerald-700",
  "bg-pink-100 text-pink-700",
];

function avatarColor(name?: string) {
  if (!name) return "bg-slate-100 text-slate-500";
  let sum = 0;
  for (const letter of name) sum += letter.charCodeAt(0);
  return avatarColors[sum % avatarColors.length];
}

function initials(name?: string) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatShort(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

function formatLong(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function countNights(checkIn: string, checkOut: string) {
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.round(
    (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / oneDay,
  );
}

// A confirmed booking whose check-out day has passed is shown as completed
function getStatus(reservation: StaffReservation) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (
    reservation.status === "confirmed" &&
    new Date(reservation.checkOut) < today
  ) {
    return "completed";
  }
  return reservation.status;
}

function Icon({ path, className }: { path: string; className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d={path} />
    </svg>
  );
}

function StatusBadge({ status }: { status: string }) {
  let style = "bg-green-50 text-green-700 ring-green-200";
  let dot = "bg-green-500";
  if (status === "cancelled") {
    style = "bg-red-50 text-red-700 ring-red-200";
    dot = "bg-red-500";
  } else if (status === "completed") {
    style = "bg-slate-100 text-slate-600 ring-slate-200";
    dot = "bg-slate-400";
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ${style}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {status}
    </span>
  );
}

function AllReservationsPage({ canCreate = false }: { canCreate?: boolean }) {
  const [reservations, setReservations] = useState<StaffReservation[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [page, setPage] = useState(1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [editForm, setEditForm] = useState({
    checkIn: "",
    checkOut: "",
    guestCount: 1,
  });

  useEffect(() => {
    api
      .get("/reservations", authHeader())
      .then((response) => setReservations(response.data.reservations))
      .catch((error) => setError(getErrorMessage(error)));
  }, [reloadKey]);

  async function cancelReservation(reservation: StaffReservation) {
    const confirmed = window.confirm(
      `Cancel reservation ${reservation.reservationNumber.slice(0, 8).toUpperCase()}?`,
    );
    if (!confirmed) {
      return;
    }

    setError("");
    setMessage("");
    try {
      await api.patch(
        `/reservations/${reservation._id}/cancel`,
        {},
        authHeader(),
      );
      setMessage("Reservation cancelled.");
      setReloadKey(reloadKey + 1);
    } catch (error) {
      setError(getErrorMessage(error));
    }
  }

  function startEdit(reservation: StaffReservation) {
    setEditingId(reservation._id);
    setEditForm({
      checkIn: reservation.checkIn.slice(0, 10),
      checkOut: reservation.checkOut.slice(0, 10),
      guestCount: reservation.guestCount,
    });
    setError("");
    setMessage("");
  }

  async function saveEdit(reservation: StaffReservation) {
    setError("");
    setMessage("");
    try {
      await api.put(`/reservations/${reservation._id}`, editForm, authHeader());
      setMessage("Reservation updated.");
      setEditingId(null);
      setReloadKey(reloadKey + 1);
    } catch (error) {
      setError(getErrorMessage(error));
    }
  }

  function countByStatus(status: string) {
    if (status === "all") return reservations.length;
    return reservations.filter((r) => getStatus(r) === status).length;
  }

  // 1. Filter by status and search text
  const text = search.toLowerCase();
  const shownReservations = reservations.filter((reservation) => {
    const matchesStatus =
      statusFilter === "all" || getStatus(reservation) === statusFilter;
    const matchesSearch =
      reservation.reservationNumber.toLowerCase().includes(text) ||
      (reservation.customer?.name ?? "").toLowerCase().includes(text) ||
      (reservation.customer?.email ?? "").toLowerCase().includes(text) ||
      (reservation.guestName ?? "").toLowerCase().includes(text) ||
      (reservation.guestEmail ?? "").toLowerCase().includes(text) ||
      (reservation.room?.roomNumber ?? "").includes(text);
    return matchesStatus && matchesSearch;
  });

  // 2. Cut the filtered list into pages
  const totalPages = Math.max(
    1,
    Math.ceil(shownReservations.length / PAGE_SIZE),
  );
  const currentPage = Math.min(page, totalPages);
  const firstIndex = (currentPage - 1) * PAGE_SIZE;
  const pageReservations = shownReservations.slice(
    firstIndex,
    firstIndex + PAGE_SIZE,
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            All reservations
          </h1>
          <p className="mt-1 text-slate-500">
            See and manage the bookings of all customers.
          </p>
        </div>
        {canCreate && !creating && (
          <button
            onClick={() => setCreating(true)}
            className="w-full rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white hover:bg-blue-700 sm:w-auto"
          >
            Create reservation
          </button>
        )}
      </div>

      {creating && (
        <CreateReservationForm
          onCancel={() => setCreating(false)}
          onCreated={() => {
            setCreating(false);
            setMessage("Reservation created.");
            setReloadKey((current) => current + 1);
          }}
        />
      )}

      {message && (
        <p className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {message}
        </p>
      )}
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {/* Filter cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {filterCards.map((card) => {
          const count = countByStatus(card.key);
          const percent =
            reservations.length === 0
              ? 0
              : Math.round((count / reservations.length) * 100);
          const isActive = statusFilter === card.key;

          return (
            <button
              key={card.key}
              onClick={() => {
                setStatusFilter(card.key);
                setPage(1);
              }}
              className={`rounded-2xl bg-white p-5 text-left shadow-sm ring-1 ring-slate-100 transition hover:-translate-y-0.5 hover:shadow-md ${
                isActive ? card.activeStyle : ""
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">
                  {card.label}
                </span>
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.iconStyle}`}
                >
                  <Icon path={card.icon} className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-800">{count}</p>
              <p className="mt-1 text-xs text-slate-400">
                {card.key === "all"
                  ? "Click a card to filter"
                  : `${percent}% of all bookings`}
              </p>
            </button>
          );
        })}
      </div>

      {/* Table card */}
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">Bookings</h2>
            <p className="text-sm text-slate-500">
              {shownReservations.length} of {reservations.length} bookings
            </p>
          </div>

          <div className="relative sm:w-80">
            <Icon
              path="M21 21l-4.35-4.35M11 18a7 7 0 100-14 7 7 0 000 14z"
              className="absolute left-3 top-2.5 h-5 w-5 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search number, customer or room"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-200"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[760px] w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Room</th>
                <th className="px-4 py-3 font-semibold">Stay</th>
                <th className="px-4 py-3 font-semibold">Total</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pageReservations.map((reservation) => {
                const isEditing = editingId === reservation._id;
                const status = getStatus(reservation);
                const isCancelled = status === "cancelled";
                const nights = countNights(
                  reservation.checkIn,
                  reservation.checkOut,
                );
                const guests = reservation.guestCount;
                const customerName =
                  reservation.customer?.name ?? reservation.guestName;
                const customerEmail =
                  reservation.customer?.email ?? reservation.guestEmail;

                return (
                  <tr
                    key={reservation._id}
                    className={`transition hover:bg-slate-50 ${
                      isCancelled ? "opacity-60" : ""
                    } ${isEditing ? "bg-blue-50/50" : ""}`}
                  >
                    {/* Customer */}
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarColor(customerName)}`}
                        >
                          {initials(customerName)}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate font-medium text-slate-800">
                            {customerName ?? (
                              <span className="italic text-slate-400">
                                Unknown guest
                              </span>
                            )}
                          </div>
                          <div className="truncate text-xs text-slate-500">
                            {customerEmail}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Room + booking number */}
                    <td className="px-4 py-4">
                      <div className="whitespace-nowrap font-semibold text-slate-800">
                        Room {reservation.room?.roomNumber}{" "}
                        <span className="font-normal capitalize text-slate-500">
                          · {reservation.room?.roomType}
                        </span>
                      </div>
                      <div
                        className="mt-1 font-mono text-xs text-slate-400"
                        title={reservation.reservationNumber}
                      >
                        #
                        {reservation.reservationNumber
                          .slice(0, 8)
                          .toUpperCase()}
                      </div>
                    </td>

                    {/* Stay: dates + nights + guests */}
                    <td className="px-4 py-4">
                      {isEditing ? (
                        <div className="flex flex-col gap-1">
                          <input
                            type="date"
                            value={editForm.checkIn}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                checkIn: e.target.value,
                              })
                            }
                            className="rounded-md border border-slate-300 px-2 py-1"
                          />
                          <input
                            type="date"
                            value={editForm.checkOut}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                checkOut: e.target.value,
                              })
                            }
                            className="rounded-md border border-slate-300 px-2 py-1"
                          />
                          <label className="flex items-center gap-2 text-xs text-slate-500">
                            Guests
                            <input
                              type="number"
                              min={1}
                              value={editForm.guestCount}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  guestCount: Number(e.target.value),
                                })
                              }
                              className="w-16 rounded-md border border-slate-300 px-2 py-1 text-sm text-slate-800"
                            />
                          </label>
                        </div>
                      ) : (
                        <>
                          <div className="whitespace-nowrap text-slate-800">
                            {formatShort(reservation.checkIn)} →{" "}
                            {formatLong(reservation.checkOut)}
                          </div>
                          <div className="text-xs text-slate-500">
                            {nights} {nights === 1 ? "night" : "nights"} ·{" "}
                            {guests} {guests === 1 ? "guest" : "guests"}
                          </div>
                        </>
                      )}
                    </td>

                    {/* Total */}
                    <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-800">
                      {reservation.totalPrice} €
                    </td>

                    {/* Status */}
                    <td className="px-4 py-4">
                      <StatusBadge status={status} />
                    </td>

                    {/* Actions */}
                    <td className="whitespace-nowrap px-4 py-4 text-right">
                      {isEditing ? (
                        <>
                          <button
                            onClick={() => void saveEdit(reservation)}
                            className="mr-2 rounded-lg bg-blue-600 px-3 py-1.5 font-medium text-white hover:bg-blue-700"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-100"
                          >
                            Back
                          </button>
                        </>
                      ) : (
                        status === "confirmed" && (
                          <>
                            <button
                              onClick={() => startEdit(reservation)}
                              className="mr-2 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() =>
                                void cancelReservation(reservation)
                              }
                              className="rounded-lg border border-red-200 px-3 py-1.5 font-medium text-red-600 hover:bg-red-50"
                            >
                              Cancel
                            </button>
                          </>
                        )
                      )}
                    </td>
                  </tr>
                );
              })}

              {shownReservations.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-14 text-center">
                    <p className="font-medium text-slate-600">
                      No reservations found
                    </p>
                    <p className="text-sm text-slate-400">
                      Try another search or filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Page numbers (only when more than one page) */}
        {totalPages > 1 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row">
            <p className="text-sm text-slate-500">
              Showing {firstIndex + 1}–
              {Math.min(firstIndex + PAGE_SIZE, shownReservations.length)} of{" "}
              {shownReservations.length}
            </p>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (number) => (
                  <button
                    key={number}
                    onClick={() => setPage(number)}
                    className={`h-9 w-9 rounded-lg text-sm font-medium ${
                      number === currentPage
                        ? "bg-blue-600 text-white"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {number}
                  </button>
                ),
              )}

              <button
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AllReservationsPage;
