import { useEffect, useState } from "react";
import { api, authHeader, getErrorMessage } from "../api";
import type { Room } from "../types";

interface Props {
  onCreated: () => void;
  onCancel: () => void;
}

function localDate() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function CreateReservationForm({ onCreated, onCancel }: Props) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [roomId, setRoomId] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guestCount, setGuestCount] = useState(1);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/rooms")
      .then((response) =>
        setRooms(
          (response.data.rooms as Room[]).filter(
            (room) => room.status === "available",
          ),
        ),
      )
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoadingRooms(false));
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    setSubmitting(true);
    try {
      await api.post(
        "/reservations",
        {
          guestName: guestName.trim(),
          guestEmail: guestEmail.trim(),
          roomId,
          checkIn,
          checkOut,
          guestCount,
        },
        authHeader(),
      );
      onCreated();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  const today = localDate();

  return (
    <form
      onSubmit={(event) => void handleSubmit(event)}
      className="space-y-4 rounded-2xl bg-white p-4 shadow sm:p-6"
    >
      <div>
        <h2 className="text-xl font-semibold text-slate-800">
          Create a reservation
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          This will be recorded as a guest booking, without linking a customer
          account.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm font-medium text-slate-700">
          Customer name
          <input
            required
            value={guestName}
            onChange={(event) => setGuestName(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            autoComplete="name"
          />
        </label>

        <label className="text-sm font-medium text-slate-700">
          Customer email
          <input
            required
            type="email"
            value={guestEmail}
            onChange={(event) => setGuestEmail(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            autoComplete="email"
          />
        </label>

        <label className="text-sm font-medium text-slate-700">
          Room
          <select
            required
            value={roomId}
            onChange={(event) => setRoomId(event.target.value)}
            disabled={loadingRooms || rooms.length === 0}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          >
            <option value="">
              {loadingRooms
                ? "Loading rooms..."
                : rooms.length === 0
                  ? "No available rooms"
                  : "Select a room"}
            </option>
            {rooms.map((room) => (
              <option key={room._id} value={room._id}>
                Room {room.roomNumber} — {room.roomType}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm font-medium text-slate-700">
          Guests
          <input
            required
            type="number"
            min={1}
            value={guestCount}
            onChange={(event) => setGuestCount(Number(event.target.value))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>

        <label className="text-sm font-medium text-slate-700">
          Check-in
          <input
            required
            type="date"
            min={today}
            value={checkIn}
            onChange={(event) => setCheckIn(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>

        <label className="text-sm font-medium text-slate-700">
          Check-out
          <input
            required
            type="date"
            min={checkIn || today}
            value={checkOut}
            onChange={(event) => setCheckOut(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={submitting || loadingRooms || rooms.length === 0}
          className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:bg-slate-400"
        >
          {submitting ? "Creating..." : "Create reservation"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-300 px-5 py-2.5 font-semibold text-slate-700 hover:bg-slate-100"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default CreateReservationForm;
