import { useState } from "react";
import type { Reservation } from "../types";

export interface ReservationChanges {
  checkIn: string;
  checkOut: string;
  guestCount: number;
}

interface Props {
  reservation: Reservation;
  showCustomer?: boolean;
  onSave: (changes: ReservationChanges) => Promise<void>;
  onCancel: () => Promise<void>;
}

const today = new Date().toISOString().slice(0, 10);

function showDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB");
}

function showWeekday(date: string) {
  return new Date(date).toLocaleDateString("en-GB", { weekday: "short" });
}

const inputStyle =
  "w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200";

function ReservationCard({
  reservation,
  showCustomer = false,
  onSave,
  onCancel,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [checkIn, setCheckIn] = useState(reservation.checkIn.slice(0, 10));
  const [checkOut, setCheckOut] = useState(reservation.checkOut.slice(0, 10));
  const [guestCount, setGuestCount] = useState(reservation.guestCount);
  const [editError, setEditError] = useState("");

  const nights = Math.round(
    (new Date(reservation.checkOut).getTime() -
      new Date(reservation.checkIn).getTime()) /
      (1000 * 60 * 60 * 24),
  );

  const isCancelled = reservation.status === "cancelled";
  const canChange = !isCancelled && reservation.checkIn.slice(0, 10) > today;

  // A booking whose check-out day has passed is shown as completed
  const isCompleted = !isCancelled && reservation.checkOut.slice(0, 10) < today;
  const statusText = isCompleted ? "completed" : reservation.status;

  // Colours for the status
  let stripe = "bg-green-500";
  let badge = "bg-green-50 text-green-700 ring-green-200";
  let dot = "bg-green-500";
  if (isCancelled) {
    stripe = "bg-red-400";
    badge = "bg-red-50 text-red-700 ring-red-200";
    dot = "bg-red-500";
  } else if (isCompleted) {
    stripe = "bg-slate-300";
    badge = "bg-slate-100 text-slate-600 ring-slate-200";
    dot = "bg-slate-400";
  }

  const photo = reservation.room?.photos?.[0];

  async function handleSave() {
    setEditError("");
    if (!checkIn || !checkOut) {
      setEditError("Check-in and check-out are required");
      return;
    }
    if (new Date(checkOut) <= new Date(checkIn)) {
      setEditError("Check-out must be after check-in");
      return;
    }
    if (!Number.isInteger(guestCount) || guestCount < 1) {
      setEditError("Guests must be a positive whole number");
      return;
    }
    try {
      await onSave({ checkIn, checkOut, guestCount });
      setEditing(false);
    } catch {
      setEditing(true);
    }
  }

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 transition hover:shadow-md ${
        isCancelled ? "opacity-70" : ""
      }`}
    >
      {/* Coloured stripe on the left */}
      <div className={`absolute left-0 top-0 h-full w-1.5 ${stripe}`} />

      <div className="flex flex-col gap-5 p-5 pl-7 sm:flex-row">
        {/* Room photo */}
        <div className="h-28 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-40">
          {photo ? (
            <img
              src={photo}
              alt={`Room ${reservation.room?.roomNumber}`}
              className={`h-full w-full object-cover ${isCancelled ? "grayscale" : ""}`}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-100 to-blue-200 text-2xl font-bold text-blue-700">
              {reservation.room?.roomNumber ?? "-"}
            </div>
          )}
        </div>

        <div className="flex-1">
          {/* Title row */}
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Room {reservation.room?.roomNumber ?? "-"}
                <span className="ml-2 text-base font-normal capitalize text-slate-500">
                  {reservation.room?.roomType}
                </span>
              </h2>
              <p className="font-mono text-xs text-slate-400">
                Reservation no.{" "}
                {reservation.reservationNumber.slice(0, 8).toUpperCase()}
              </p>
              {showCustomer && reservation.customer && (
                <p className="mt-1 text-sm text-slate-600">
                  {reservation.customer.name} · {reservation.customer.email}
                </p>
              )}
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium capitalize ring-1 ${badge}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
              {statusText}
            </span>
          </div>

          {/* Dates and guests */}
          {!editing && (
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <div className="rounded-xl bg-slate-50 px-4 py-2">
                <p className="text-xs text-slate-500">Check-in</p>
                <p className="font-semibold text-slate-800">
                  {showDate(reservation.checkIn)}
                </p>
                <p className="text-xs text-slate-400">
                  {showWeekday(reservation.checkIn)}
                </p>
              </div>

              <div className="flex flex-col items-center text-slate-400">
                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                  {nights} night(s)
                </span>
                <span className="text-lg">→</span>
              </div>

              <div className="rounded-xl bg-slate-50 px-4 py-2">
                <p className="text-xs text-slate-500">Check-out</p>
                <p className="font-semibold text-slate-800">
                  {showDate(reservation.checkOut)}
                </p>
                <p className="text-xs text-slate-400">
                  {showWeekday(reservation.checkOut)}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 px-4 py-2">
                <p className="text-xs text-slate-500">Guests</p>
                <p className="font-semibold text-slate-800">
                  {reservation.guestCount}
                </p>
                <p className="text-xs text-slate-400">
                  {reservation.guestCount === 1 ? "person" : "people"}
                </p>
              </div>
            </div>
          )}

          {/* Edit form */}
          {editing && (
            <div className="mt-4 grid gap-3 rounded-xl bg-blue-50/50 p-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Check-in
                </label>
                <input
                  type="date"
                  value={checkIn}
                  min={today}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className={inputStyle}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Check-out
                </label>
                <input
                  type="date"
                  value={checkOut}
                  min={checkIn}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className={inputStyle}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Guests
                </label>
                <input
                  type="number"
                  min={1}
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  className={inputStyle}
                />
              </div>
            </div>
          )}
          {editing && editError && (
            <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {editError}
            </p>
          )}
        </div>
      </div>

      {/* Bottom bar: total + buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-3 pl-7">
        <p className="text-sm text-slate-500">
          Total{" "}
          <span className="ml-1 text-lg font-bold text-slate-800">
            {reservation.totalPrice} €
          </span>
        </p>

        {canChange && (
          <div className="flex flex-wrap gap-2">
            {editing ? (
              <>
                <button
                  onClick={() => void handleSave()}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Save changes
                </button>
                <button
                  onClick={() => setEditing(false)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Back
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setEditing(true)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                >
                  Change
                </button>
                <button
                  onClick={() => void onCancel()}
                  className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  Cancel booking
                </button>
              </>
            )}
          </div>
        )}

        {!canChange && !isCancelled && !isCompleted && (
          <p className="text-xs text-slate-400">
            Stay has started – contact reception for changes
          </p>
        )}
      </div>
    </div>
  );
}

export default ReservationCard;
