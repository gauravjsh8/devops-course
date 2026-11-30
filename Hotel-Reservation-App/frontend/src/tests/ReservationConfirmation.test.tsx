import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ReservationConfirmation from "../features/reservations/ReservationConfirmation";

const { mockSave, mockText } = vi.hoisted(() => ({
  mockSave: vi.fn(),
  mockText: vi.fn(),
}));

vi.mock("jspdf", () => ({
  jsPDF: class {
    setProperties = vi.fn();
    setFont = vi.fn();
    setFontSize = vi.fn();
    setTextColor = vi.fn();
    text = mockText;
    splitTextToSize = (value: string) => [value];
    addPage = vi.fn();
    save = mockSave;
  },
}));

describe("ReservationConfirmation", () => {
  beforeEach(() => {
    mockSave.mockReset();
    mockText.mockReset();
  });

  it("downloads a PDF containing the reservation and guest details", async () => {
    render(
      <ReservationConfirmation
        reservationNumber="abc12345-0000-0000-0000-000000000000"
        status="confirmed"
        guestName="Alex Guest"
        email="alex@example.com"
        roomNumber="101"
        roomType="double"
        checkIn="2030-05-01"
        checkOut="2030-05-03"
        guestCount={2}
        totalPrice={240}
        emailSent={false}
        onClose={vi.fn()}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Download confirmation PDF" }),
    );

    await waitFor(() =>
      expect(mockSave).toHaveBeenCalledWith("reservation-abc12345.pdf"),
    );
    const pdfText = mockText.mock.calls
      .map(([text]) => (Array.isArray(text) ? text.join(" ") : text))
      .join(" ");
    expect(pdfText).toContain("Alex Guest");
    expect(pdfText).toContain("alex@example.com");
    expect(pdfText).toContain("Reservation number:");
    expect(pdfText).toContain("101 (double)");
    expect(pdfText).toContain("240.00 EUR");
  });
});
