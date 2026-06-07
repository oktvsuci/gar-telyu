"use client";

import { useState } from "react";
import { useAppContext, UserRole } from "@/context/AppContext";

interface NavbarProps {
  activeView: UserRole;
  onChangeView: (view: UserRole) => void;
}

export default function Navbar({ activeView, onChangeView }: NavbarProps) {
  const { authUser, logout, notifications } = useAppContext();
  const [showNotif, setShowNotif] = useState(false);
  const { markNotifRead, deleteNotif, markAllNotifRead } = useAppContext();

  const unread = notifications.filter(
    (n) => n.role === activeView && !n.isRead
  ).length;

  function formatTs(iso: string) {
    return new Date(iso).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <header className="bg-[#a3141f] sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-full bg-white flex items-center justify-center flex-shrink-0"
            data-testid="navbar-logo"
          >
            <span className="text-[#a3141f] font-extrabold text-sm select-none">
              G
            </span>
          </div>
          <div className="hidden sm:block">
            <p className="text-white font-bold text-sm leading-tight">
              GAR · Get A Room
            </p>
            <p className="text-red-200 text-xs leading-tight">
              Telkom University
            </p>
          </div>
        </div>

        {/* Center toggle */}
        <div
          className="flex rounded-lg overflow-hidden border border-white/30 text-xs font-semibold"
          data-testid="nav-role-toggle"
        >
          <button
            id="nav-mahasiswa"
            data-testid="nav-mahasiswa"
            onClick={() => onChangeView("mahasiswa")}
            className={`px-4 py-1.5 transition ${
              activeView === "mahasiswa"
                ? "bg-white text-[#a3141f]"
                : "bg-transparent text-white hover:bg-white/20"
            }`}
          >
            👤 Mahasiswa
          </button>
          <button
            id="nav-admin"
            data-testid="nav-admin"
            onClick={() => onChangeView("admin")}
            className={`px-4 py-1.5 transition ${
              activeView === "admin"
                ? "bg-white text-[#a3141f]"
                : "bg-transparent text-white hover:bg-white/20"
            }`}
          >
            🛡 Admin
          </button>
        </div>

        {/* Right: user + notif + logout */}
        <div className="flex items-center gap-2">
          {/* Bell */}
          <div className="relative">
            <button
              id="btn-notif-bell"
              data-testid="btn-notif-bell"
              onClick={() => setShowNotif((v) => !v)}
              className="relative text-white hover:text-red-200 transition p-1"
              aria-label="Notifikasi"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
              {unread > 0 && (
                <span
                  className="absolute -top-1 -right-1 bg-yellow-400 text-gray-900 text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center"
                  data-testid="notif-badge"
                >
                  {unread}
                </span>
              )}
            </button>

            {showNotif && (
              <div
                className="absolute right-0 top-10 w-80 bg-white rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden"
                data-testid="notif-dropdown"
              >
                <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-b">
                  <span className="font-semibold text-sm text-gray-700">
                    Notifikasi
                  </span>
                  <button
                    id="btn-mark-all-read"
                    data-testid="btn-mark-all-read"
                    onClick={() => markAllNotifRead(activeView)}
                    className="text-xs text-[#a3141f] hover:underline"
                  >
                    Tandai semua dibaca
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y">
                  {notifications.filter((n) => n.role === activeView)
                    .length === 0 ? (
                    <p className="text-xs text-gray-400 text-center py-6">
                      Tidak ada notifikasi.
                    </p>
                  ) : (
                    notifications
                      .filter((n) => n.role === activeView)
                      .map((n) => (
                        <div
                          key={n.id}
                          data-testid={`notif-item-${n.id}`}
                          className={`flex items-start gap-2 px-4 py-3 text-xs ${
                            n.isRead ? "bg-white" : "bg-red-50"
                          }`}
                        >
                          <span
                            className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${
                              n.isRead ? "bg-gray-300" : "bg-[#a3141f]"
                            }`}
                          />
                          <div className="flex-1">
                            <p className="text-gray-700 leading-tight">
                              {n.pesan}
                            </p>
                            <p className="text-gray-400 mt-0.5">
                              {formatTs(n.timestamp)}
                            </p>
                          </div>
                          <div className="flex flex-col gap-1 flex-shrink-0">
                            {!n.isRead && (
                              <button
                                data-testid={`btn-notif-read-${n.id}`}
                                onClick={() => markNotifRead(n.id)}
                                className="text-blue-500 hover:text-blue-700 text-xs"
                                title="Tandai dibaca"
                              >
                                ✓
                              </button>
                            )}
                            <button
                              data-testid={`btn-notif-delete-${n.id}`}
                              onClick={() => deleteNotif(n.id)}
                              className="text-red-400 hover:text-red-600 text-xs"
                              title="Hapus"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User chip */}
          {authUser && (
            <div
              className="hidden sm:flex items-center gap-1.5 bg-white/10 rounded-lg px-2 py-1"
              data-testid="navbar-user-chip"
            >
              <span className="text-white text-xs font-medium">
                {authUser.nama}
              </span>
              {authUser.nim && (
                <span className="text-red-200 text-xs">
                  · {authUser.nim}
                </span>
              )}
            </div>
          )}

          {/* Logout */}
          <button
            id="btn-logout"
            data-testid="btn-logout"
            onClick={logout}
            className="text-white text-xs border border-white/30 px-3 py-1.5 rounded-lg hover:bg-white/20 transition font-medium"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
