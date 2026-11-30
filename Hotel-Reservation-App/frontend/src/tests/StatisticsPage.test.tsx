import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import StatisticsPage from "../pages/StatisticsPage";
import { api } from "../api";

vi.mock("../api", () => ({
  api: { get: vi.fn() },
  authHeader: () => ({}),
  getErrorMessage: () => "Server error",
}));

const mockedGet = vi.mocked(api.get);

const statistics = {
  totalReservations: 7,
  cancelledReservations: 2,
  availableRooms: 3,
  occupancyRate: 33.333,
  revenue: 500,
};

describe("StatisticsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows a loading text first", () => {
    mockedGet.mockReturnValue(new Promise(() => {}));
    render(<StatisticsPage />);

    expect(screen.getByText("Loading statistics...")).toBeInTheDocument();
  });

  it("loads statistics from the admin endpoint", async () => {
    mockedGet.mockResolvedValue({ data: { statistics } });
    render(<StatisticsPage />);

    await screen.findByText("Statistics");
    expect(mockedGet).toHaveBeenCalledWith(
      "/admin/statistics",
      expect.anything(),
    );
  });

  it("shows the numbers from the backend", async () => {
    mockedGet.mockResolvedValue({ data: { statistics } });
    render(<StatisticsPage />);

    expect(await screen.findByText("500 €")).toBeInTheDocument(); // revenue
    expect(screen.getByText("7")).toBeInTheDocument(); // total reservations
    expect(screen.getByText("3")).toBeInTheDocument(); // available rooms
    expect(screen.getByText("2")).toBeInTheDocument(); // cancelled
  });

  it("calculates active reservations and rounds occupancy", async () => {
    mockedGet.mockResolvedValue({ data: { statistics } });
    render(<StatisticsPage />);

    // active = 7 total - 2 cancelled
    expect(await screen.findByText("5")).toBeInTheDocument();
    // 33.333 is rounded to 33
    expect(screen.getByText("33 %")).toBeInTheDocument();
  });

  it("shows an error when loading fails", async () => {
    mockedGet.mockRejectedValue(new Error("fail"));
    render(<StatisticsPage />);

    expect(await screen.findByText("Server error")).toBeInTheDocument();
  });
});
