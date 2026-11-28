import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import AllReservationsPage from "../pages/AllReservationsPage";
import { api } from "../api";

vi.mock("../api", () => ({
  api: { get: vi.fn(), patch: vi.fn(), put: vi.fn() },
  authHeader: () => ({}),
  getErrorMessage: () => "Server error",
}));

const mockedGet = vi.mocked(api.get);
const mockedPatch = vi.mocked(api.patch);
const mockedPut = vi.mocked(api.put);

const room = {
  _id: "room1",
  roomNumber: "101",
  roomType: "double",
  beds: 2,
  description: "Double room",
  maxGuests: 2,
  pricePerNight: 100,
  facilities: [],
  photos: [],
};

const reservations = [
  {
    _id: "r1",
    reservationNumber: "aaaa1111-0000-0000-0000-000000000000",
    room,
    customer: { name: "Alice Smith", email: "alice@test.com" },
    checkIn: "2030-05-01T00:00:00.000Z",
    checkOut: "2030-05-03T00:00:00.000Z",
    guestCount: 2,
    totalPrice: 200,
    status: "confirmed",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    _id: "r2",
    reservationNumber: "bbbb2222-0000-0000-0000-000000000000",
    room,
    customer: { name: "Bob Brown", email: "bob@test.com" },
    checkIn: "2030-06-01T00:00:00.000Z",
    checkOut: "2030-06-04T00:00:00.000Z",
    guestCount: 1,
    totalPrice: 300,
    status: "cancelled",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    _id: "r3",
    reservationNumber: "cccc3333-0000-0000-0000-000000000000",
    room,
    customer: { name: "Carol Jones", email: "carol@test.com" },
    checkIn: "2020-01-01T00:00:00.000Z",
    checkOut: "2020-01-03T00:00:00.000Z",
    guestCount: 1,
    totalPrice: 200,
    status: "confirmed",
    createdAt: "2020-01-01T00:00:00.000Z",
  },
];

describe("AllReservationsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedGet.mockResolvedValue({ data: { reservations } });
  });

  it("loads and shows all reservations", async () => {
    render(<AllReservationsPage />);

    expect(await screen.findByText("Alice Smith")).toBeInTheDocument();
    expect(screen.getByText("Bob Brown")).toBeInTheDocument();
    expect(screen.getByText("Carol Jones")).toBeInTheDocument();
    expect(mockedGet).toHaveBeenCalledWith("/reservations", expect.anything());
  });

  it("shows a past confirmed booking as completed without buttons", async () => {
    render(<AllReservationsPage />);

    const carolRow = (await screen.findByText("Carol Jones")).closest("tr")!;
    expect(within(carolRow).getByText("completed")).toBeInTheDocument();
    expect(within(carolRow).queryByRole("button")).not.toBeInTheDocument();

    // Only Alice's future booking can be edited
    expect(screen.getAllByRole("button", { name: "Edit" })).toHaveLength(1);
  });

  it("filters by status when a card is clicked", async () => {
    render(<AllReservationsPage />);
    await screen.findByText("Alice Smith");

    fireEvent.click(screen.getByRole("button", { name: /cancelled/i }));

    expect(screen.getByText("Bob Brown")).toBeInTheDocument();
    expect(screen.queryByText("Alice Smith")).not.toBeInTheDocument();
    expect(screen.queryByText("Carol Jones")).not.toBeInTheDocument();
  });

  it("filters by search text", async () => {
    render(<AllReservationsPage />);
    await screen.findByText("Alice Smith");

    fireEvent.change(
      screen.getByPlaceholderText("Search number, customer or room"),
      { target: { value: "carol" } },
    );

    expect(screen.getByText("Carol Jones")).toBeInTheDocument();
    expect(screen.queryByText("Alice Smith")).not.toBeInTheDocument();
  });

  it("cancels a reservation", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    mockedPatch.mockResolvedValue({ data: {} });
    render(<AllReservationsPage />);
    await screen.findByText("Alice Smith");

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(
      await screen.findByText("Reservation cancelled."),
    ).toBeInTheDocument();
    expect(mockedPatch).toHaveBeenCalledWith(
      "/reservations/r1/cancel",
      {},
      expect.anything(),
    );
  });

  it("edits and saves a reservation", async () => {
    mockedPut.mockResolvedValue({ data: {} });
    render(<AllReservationsPage />);
    await screen.findByText("Alice Smith");

    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.change(screen.getByDisplayValue("2"), {
      target: { value: "3" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Reservation updated.")).toBeInTheDocument();
    expect(mockedPut).toHaveBeenCalledWith(
      "/reservations/r1",
      { checkIn: "2030-05-01", checkOut: "2030-05-03", guestCount: 3 },
      expect.anything(),
    );
  });

  it("shows an error when loading fails", async () => {
    mockedGet.mockRejectedValue(new Error("fail"));
    render(<AllReservationsPage />);

    expect(await screen.findByText("Server error")).toBeInTheDocument();
  });
});
