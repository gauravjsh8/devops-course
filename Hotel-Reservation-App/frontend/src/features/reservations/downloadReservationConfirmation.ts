export interface ConfirmationDetails {
  reservationNumber: string;
  status: string;
  guestName: string;
  email: string;
  roomNumber: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  guestCount: number;
  totalPrice: number;
}

function formatDate(value: string) {
  return new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString(
    "en-GB",
    { day: "numeric", month: "long", year: "numeric" },
  );
}

export async function downloadReservationConfirmation(
  details: ConfirmationDetails,
) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF();
  pdf.setProperties({
    title: `Reservation ${details.reservationNumber}`,
    subject: "Hotel reservation confirmation",
  });
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(20);
  pdf.text("Reservation confirmation", 20, 25);

  const entries = [
    ["Reservation number", details.reservationNumber],
    ["Status", details.status],
    ["Guest", details.guestName],
    ["Email", details.email],
    ["Room", `${details.roomNumber} (${details.roomType})`],
    ["Check-in", formatDate(details.checkIn)],
    ["Check-out", formatDate(details.checkOut)],
    ["Guests", String(details.guestCount)],
    ["Total", `${details.totalPrice.toFixed(2)} EUR`],
  ];

  pdf.setFontSize(11);
  let y = 42;
  for (const [label, value] of entries) {
    const lines = pdf.splitTextToSize(value, 120);
    if (y + lines.length * 6 > 275) {
      pdf.addPage();
      y = 20;
    }

    pdf.setFont("helvetica", "bold");
    pdf.text(`${label}:`, 20, y);
    pdf.setFont("helvetica", "normal");
    pdf.text(lines, 70, y);
    y += Math.max(lines.length, 1) * 6 + 4;
  }

  pdf.setFontSize(9);
  pdf.setTextColor(100);
  pdf.text("Please keep this document for your records.", 20, y + 8);

  const shortReference = details.reservationNumber
    .replace(/[^a-z0-9]/gi, "")
    .slice(0, 8)
    .toLowerCase();
  pdf.save(`reservation-${shortReference || "confirmation"}.pdf`);
}
