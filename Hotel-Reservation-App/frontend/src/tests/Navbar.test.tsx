import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import type { User } from "../types";
import Navbar from "../components/Navbar";

const customer: User = {
  id: "1",
  name: "Gaurav",
  email: "gaurav@example.com",
  role: "customer",
};

const admin: User = {
  id: "2",
  name: "Admin",
  email: "admin@example.com",
  role: "administrator",
};

// Show the Navbar for a user (or null = logged out)
function showNavbar(user: User | null) {
  const onLogout = vi.fn();
  render(
    <MemoryRouter>
      <Navbar user={user} onLogout={onLogout} />
    </MemoryRouter>,
  );
  return onLogout;
}

async function openMenu() {
  await userEvent.click(
    screen.getByRole("button", { name: "Open navigation menu" }),
  );
}

describe("Navbar", () => {
  it("opens and closes the mobile navigation menu", async () => {
    showNavbar(null);

    const menuButton = screen.getByRole("button", {
      name: "Open navigation menu",
    });
    const menu = document.getElementById("primary-navigation");
    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(menu).toHaveClass("hidden");

    await openMenu();
    expect(screen.getByRole("button", { name: "Close navigation menu" }))
      .toHaveAttribute("aria-expanded", "true");
    expect(menu).toHaveClass("flex");
    expect(menu).not.toHaveClass("hidden");
    expect(screen.getByText("Rooms")).toBeInTheDocument();
    expect(screen.getByText("Log in")).toBeInTheDocument();
    expect(screen.getByText("Sign up")).toBeInTheDocument();

    await userEvent.click(screen.getByText("Rooms"));
    expect(
      screen.getByRole("button", { name: "Open navigation menu" }),
    ).toHaveAttribute("aria-expanded", "false");
    expect(menu).toHaveClass("hidden");
  });

  it("shows customer links for a customer", async () => {
    showNavbar(customer);
    await openMenu();

    expect(screen.getByText("Gaurav")).toBeInTheDocument();
    expect(screen.getByText("My reservations")).toBeInTheDocument();
    expect(screen.queryByText("Manage rooms")).not.toBeInTheDocument();
  });

  it("shows admin links for an administrator", async () => {
    showNavbar(admin);
    await openMenu();

    expect(screen.getByText("All reservations")).toBeInTheDocument();
    expect(screen.getByText("Manage rooms")).toBeInTheDocument();
    expect(screen.getByText("Statistics")).toBeInTheDocument();
    expect(screen.queryByText("My reservations")).not.toBeInTheDocument();
  });

  it("calls onLogout when Log out is clicked", async () => {
    const onLogout = showNavbar(customer);
    await openMenu();

    await userEvent.click(screen.getByText("Log out"));

    expect(onLogout).toHaveBeenCalled();
  });
});
