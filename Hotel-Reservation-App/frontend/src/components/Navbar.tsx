import { useState } from "react";
import { Link } from "react-router";
import type { User } from "../types";

interface Props {
  user: User | null;
  onLogout: () => void;
}

function Navbar({ user, onLogout }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <nav className="sticky top-0 z-10 bg-white px-3 py-3 shadow-sm sm:px-6 lg:flex lg:items-center lg:gap-6">
      <div className="flex items-center justify-between">
        <Link to="/" onClick={closeMenu} className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 font-bold text-white">
            H
          </span>
          <span className="text-lg font-bold text-slate-800">
            Hotel Reservation
          </span>
        </Link>
        <button
          type="button"
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((isOpen) => !isOpen)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 lg:hidden"
        >
          <span className="sr-only">
            {menuOpen ? "Close menu" : "Open menu"}
          </span>
          {menuOpen ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6">
              <path
                d="M6 6l12 12M18 6L6 18"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
              />
            </svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6">
              <path
                d="M4 6h16M4 12h16M4 18h16"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
              />
            </svg>
          )}
        </button>
      </div>
      <div
        id="primary-navigation"
        className={`${menuOpen ? "flex" : "hidden"} mt-3 flex-col gap-2 border-t border-slate-200 pt-3 lg:mt-0 lg:flex lg:flex-1 lg:flex-row lg:items-center lg:gap-2 lg:border-0 lg:pt-0`}
      >
        <div className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-2">
          <Link
            to="/rooms"
            onClick={closeMenu}
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            Rooms
          </Link>

          {user?.role === "customer" && (
            <Link
              to="/my-reservations"
              onClick={closeMenu}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              My reservations
            </Link>
          )}

          {(user?.role === "receptionist" ||
            user?.role === "administrator") && (
            <Link
              to="/reservations"
              onClick={closeMenu}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              All reservations
            </Link>
          )}

          {user?.role === "administrator" && (
            <>
              <Link
                to="/admin/rooms"
                onClick={closeMenu}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                Manage rooms
              </Link>
              <Link
                to="/admin/statistics"
                onClick={closeMenu}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                Statistics
              </Link>
            </>
          )}
        </div>

        <div className="flex flex-col gap-2 border-t border-slate-200 pt-3 lg:ml-auto lg:flex-row lg:items-center lg:justify-end lg:gap-3 lg:border-0 lg:pt-0">
          {user ? (
            <>
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="text-sm leading-tight">
                  <span className="block max-w-36 font-semibold text-slate-800">
                    {user.name}
                  </span>
                  <span className="block max-w-36 capitalize text-slate-500">
                    {user.role}
                  </span>
                </span>
              </div>
              <button
                onClick={() => {
                  closeMenu();
                  onLogout();
                }}
                className="rounded-lg border border-slate-300 px-4 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 lg:text-center"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                onClick={closeMenu}
                className="rounded-lg border border-blue-600 px-4 py-2 text-center text-sm font-semibold text-blue-600 hover:bg-blue-50"
              >
                Log in
              </Link>
              <Link
                to="/register"
                onClick={closeMenu}
                className="rounded-lg bg-blue-600 px-4 py-2 text-center text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
