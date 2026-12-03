import { useState } from "react";
import {
  downloadReservationConfirmation,
  type ConfirmationDetails,
} from "./downloadReservationConfirmation";

interface Props {
  reservationNumber: ConfirmationDetails["reservationNumber"];
  status: ConfirmationDetails["status"];
  guestName: ConfirmationDetails["guestName"];
  email: ConfirmationDetails["email"];
  roomNumber: ConfirmationDetails["roomNumber"];
  roomType: ConfirmationDetails["roomType"];
  checkIn: ConfirmationDetails["checkIn"];
  checkOut: ConfirmationDetails["checkOut"];
  guestCount: ConfirmationDetails["guestCount"];
  totalPrice: ConfirmationDetails["totalPrice"];
  emailSent: boolean;
  onClose: () => void;
}

export default function ReservationConfirmation({
  reservationNumber,
  status,
  guestName,
  email,
  roomNumber,
  roomType,
  checkIn,
  checkOut,
  guestCount,
  totalPrice,
  emailSent,
  onClose,
}: Props) {
  const [downloadError, setDownloadError] = useState("");
  const [downloading, setDownloading] = useState(false);

  async function handleDownload() {
    setDownloadError("");
    setDownloading(true);
    try {
      await downloadReservationConfirmation({
        reservationNumber,
        status,
        guestName,
        email,
        roomNumber,
        roomType,
        checkIn,
        checkOut,
        guestCount,
        totalPrice,
      });
    } catch (error) {
      console.error("Unable to generate reservation confirmation PDF:", error);
      setDownloadError("Could not create the confirmation PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-xl"
        role="alertdialog"
        aria-modal="true"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-2xl text-green-700">
          ✓
        </div>
        <h2 className="mt-3 text-xl font-bold text-slate-800">
          Reservation confirmed
        </h2>
        <p className="mt-2 text-sm text-slate-600">Reservation number</p>
        <p className="font-mono font-bold text-slate-900">{reservationNumber}</p>
        <p className="mt-2 text-sm">
          Status: <span className="font-semibold capitalize">{status}</span>
        </p>
        <p className="mt-3 text-sm text-slate-600">
          {emailSent
            ? `Confirmation sent to ${email}`
            : `A confirmation summary is available for ${email}`}
        </p>
        {downloadError && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            {downloadError}
          </p>
        )}
        <button
          onClick={() => void handleDownload()}
          disabled={downloading}
          className="mt-5 w-full rounded-lg border border-blue-600 px-4 py-2.5 font-semibold text-blue-700 hover:bg-blue-50"
        >
          {downloading ? "Preparing PDF..." : "Download confirmation PDF"}
        </button>
        <button
          onClick={onClose}
          className="mt-3 w-full rounded-lg bg-blue-600 py-2.5 font-semibold text-white"
        >
          Close
        </button>
      </div>
    </div>
  );
}
