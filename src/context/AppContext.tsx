"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";

// ─── TYPES ───────────────────────────────────────────────────────────────────

export type BookingStatus = "Pending" | "Approved" | "Rejected";
export type UserRole = "mahasiswa" | "admin";

export interface Room {
  id: string;
  namaGedung: string;
  nomorRuangan: string;
  kapasitas: number;
  fasilitas: string[];
  isAvailable: boolean;
  catatan?: string;
}

export interface Booking {
  id: string;
  namaUser: string;
  nim: string;
  email: string;
  nomorRuangan: string;
  namaGedung: string;
  tanggal: string;
  jamMulai: string;
  jamSelesai: string;
  keperluan: string;
  status: BookingStatus;
  createdAt: string;
}

export interface Notification {
  id: string;
  role: UserRole;
  pesan: string;
  isRead: boolean;
  timestamp: string;
}

export interface AuthUser {
  nama: string;
  email: string;
  nim?: string;
  role: UserRole;
}

// ─── SEED DATA ────────────────────────────────────────────────────────────────

const today = new Date().toISOString().split("T")[0];

const INITIAL_ROOMS: Room[] = [
  {
    id: "room-1",
    namaGedung: "GKU (Gedung Kuliah Umum)",
    nomorRuangan: "GKU-101",
    kapasitas: 40,
    fasilitas: ["Proyektor", "AC", "Whiteboard", "WiFi"],
    isAvailable: true,
  },
  {
    id: "room-2",
    namaGedung: "GKU (Gedung Kuliah Umum)",
    nomorRuangan: "GKU-201",
    kapasitas: 60,
    fasilitas: ["Proyektor", "AC", "Mic System", "WiFi"],
    isAvailable: true,
  },
  {
    id: "room-3",
    namaGedung: "TULT",
    nomorRuangan: "TULT-301",
    kapasitas: 30,
    fasilitas: ["Proyektor", "AC", "Smart TV"],
    isAvailable: true,
  },
  {
    id: "room-4",
    namaGedung: "TULT",
    nomorRuangan: "TULT-Lab-A",
    kapasitas: 35,
    fasilitas: ["PC 35 Unit", "AC", "Proyektor"],
    isAvailable: false,
    catatan: "Sedang Renovasi",
  },
  {
    id: "room-5",
    namaGedung: "Gedung Bangkit",
    nomorRuangan: "BB-301",
    kapasitas: 50,
    fasilitas: ["Proyektor", "AC", "Whiteboard", "WiFi"],
    isAvailable: true,
  },
  {
    id: "room-6",
    namaGedung: "Gedung Bangkit",
    nomorRuangan: "BB-Aula",
    kapasitas: 150,
    fasilitas: ["Sound System", "AC", "Proyektor Besar", "Stage"],
    isAvailable: true,
  },
];

const INITIAL_BOOKINGS: Booking[] = [
  {
    id: "booking-1",
    namaUser: "Budi Santoso",
    nim: "1301210001",
    email: "budi@student.telkomuniversity.ac.id",
    nomorRuangan: "GKU-101",
    namaGedung: "GKU (Gedung Kuliah Umum)",
    tanggal: today,
    jamMulai: "08:00",
    jamSelesai: "10:00",
    keperluan: "Rapat UKM Robotik",
    status: "Approved",
    createdAt: new Date().toISOString(),
  },
  {
    id: "booking-2",
    namaUser: "Siti Rahayu",
    nim: "1301210022",
    email: "siti@student.telkomuniversity.ac.id",
    nomorRuangan: "TULT-301",
    namaGedung: "TULT",
    tanggal: today,
    jamMulai: "13:00",
    jamSelesai: "15:00",
    keperluan: "Seminar Kecil Jurusan",
    status: "Pending",
    createdAt: new Date().toISOString(),
  },
  {
    id: "booking-3",
    namaUser: "Budi Santoso",
    nim: "1301210001",
    email: "budi@student.telkomuniversity.ac.id",
    nomorRuangan: "BB-Aula",
    namaGedung: "Gedung Bangkit",
    tanggal: today,
    jamMulai: "16:00",
    jamSelesai: "18:00",
    keperluan: "Latihan Paduan Suara",
    status: "Rejected",
    createdAt: new Date().toISOString(),
  },
];

const INITIAL_NOTIFS: Notification[] = [
  {
    id: "notif-1",
    role: "admin",
    pesan: "Pengajuan baru dari Siti Rahayu (TULT-301) menunggu persetujuan.",
    isRead: false,
    timestamp: new Date().toISOString(),
  },
  {
    id: "notif-2",
    role: "mahasiswa",
    pesan: "Peminjaman BB-Aula kamu telah DITOLAK oleh Admin.",
    isRead: false,
    timestamp: new Date().toISOString(),
  },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function isOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string
): boolean {
  return (
    timeToMinutes(aStart) < timeToMinutes(bEnd) &&
    timeToMinutes(aEnd) > timeToMinutes(bStart)
  );
}

function genId(): string {
  return Math.random().toString(36).slice(2, 10);
}

// ─── CONTEXT TYPE ─────────────────────────────────────────────────────────────

interface AppContextType {
  // Auth
  authUser: AuthUser | null;
  login: (user: AuthUser) => void;
  logout: () => void;

  // Rooms
  rooms: Room[];
  addRoom: (room: Omit<Room, "id">) => void;
  deleteRoom: (id: string) => void;
  toggleRoomStatus: (id: string) => void;

  // Bookings
  bookings: Booking[];
  addBooking: (booking: Omit<Booking, "id" | "createdAt">) => void;
  cancelBooking: (id: string) => void;
  updateBookingStatus: (
    id: string,
    status: "Approved" | "Rejected"
  ) => { success: boolean; error?: string };

  // Notifications
  notifications: Notification[];
  markNotifRead: (id: string) => void;
  deleteNotif: (id: string) => void;
  markAllNotifRead: (role: UserRole) => void;
}

// ─── CONTEXT ─────────────────────────────────────────────────────────────────

const AppContext = createContext<AppContextType | null>(null);

export function AppContextProvider({ children }: { children: ReactNode }) {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [rooms, setRooms] = useState<Room[]>(INITIAL_ROOMS);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [notifications, setNotifications] =
    useState<Notification[]>(INITIAL_NOTIFS);

  // ── Auth ──
  const login = useCallback((user: AuthUser) => setAuthUser(user), []);
  const logout = useCallback(() => setAuthUser(null), []);

  // ── Rooms ──
  const addRoom = useCallback((room: Omit<Room, "id">) => {
    setRooms((prev) => [...prev, { ...room, id: `room-${genId()}` }]);
  }, []);

  const deleteRoom = useCallback((id: string) => {
    setRooms((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const toggleRoomStatus = useCallback((id: string) => {
    setRooms((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, isAvailable: !r.isAvailable } : r
      )
    );
  }, []);

  // ── Bookings ──
  const addBooking = useCallback(
    (booking: Omit<Booking, "id" | "createdAt">) => {
      const newB: Booking = {
        ...booking,
        id: `booking-${genId()}`,
        createdAt: new Date().toISOString(),
      };
      setBookings((prev) => [...prev, newB]);
      setNotifications((prev) => [
        {
          id: `notif-${genId()}`,
          role: "admin",
          pesan: `Pengajuan baru dari ${booking.namaUser} (${booking.nomorRuangan}, ${booking.tanggal}) menunggu persetujuan.`,
          isRead: false,
          timestamp: new Date().toISOString(),
        },
        {
          id: `notif-${genId()}`,
          role: "mahasiswa",
          pesan: `Pengajuan kamu untuk ${booking.nomorRuangan} pada ${booking.tanggal} berhasil dikirim.`,
          isRead: false,
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ]);
    },
    []
  );

  const cancelBooking = useCallback((id: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== id));
    setNotifications((prev) => [
      {
        id: `notif-${genId()}`,
        role: "admin",
        pesan: `Sebuah pengajuan dibatalkan oleh mahasiswa.`,
        isRead: false,
        timestamp: new Date().toISOString(),
      },
      ...prev,
    ]);
  }, []);

  const updateBookingStatus = useCallback(
    (
      id: string,
      status: "Approved" | "Rejected"
    ): { success: boolean; error?: string } => {
      const target = bookings.find((b) => b.id === id);
      if (!target) return { success: false, error: "Booking tidak ditemukan." };

      if (status === "Approved") {
        const conflict = bookings.find(
          (b) =>
            b.id !== id &&
            b.status === "Approved" &&
            b.nomorRuangan === target.nomorRuangan &&
            b.tanggal === target.tanggal &&
            isOverlap(
              b.jamMulai,
              b.jamSelesai,
              target.jamMulai,
              target.jamSelesai
            )
        );
        if (conflict) {
          return {
            success: false,
            error: `Jadwal Bentrok dengan Peminjaman Lain! (${conflict.namaUser}, ${conflict.jamMulai}–${conflict.jamSelesai})`,
          };
        }
      }

      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status } : b))
      );

      const label = status === "Approved" ? "DISETUJUI" : "DITOLAK";
      setNotifications((prev) => [
        {
          id: `notif-${genId()}`,
          role: "mahasiswa",
          pesan: `Peminjaman ${target.nomorRuangan} pada ${target.tanggal} (${target.jamMulai}–${target.jamSelesai}) telah ${label}.`,
          isRead: false,
          timestamp: new Date().toISOString(),
        },
        {
          id: `notif-${genId()}`,
          role: "admin",
          pesan: `Kamu ${label === "DISETUJUI" ? "menyetujui" : "menolak"} peminjaman ${target.nomorRuangan} oleh ${target.namaUser}.`,
          isRead: false,
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ]);

      return { success: true };
    },
    [bookings]
  );

  // ── Notifications ──
  const markNotifRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  }, []);

  const deleteNotif = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const markAllNotifRead = useCallback((role: UserRole) => {
    setNotifications((prev) =>
      prev.map((n) => (n.role === role ? { ...n, isRead: true } : n))
    );
  }, []);

  return (
    <AppContext.Provider
      value={{
        authUser,
        login,
        logout,
        rooms,
        addRoom,
        deleteRoom,
        toggleRoomStatus,
        bookings,
        addBooking,
        cancelBooking,
        updateBookingStatus,
        notifications,
        markNotifRead,
        deleteNotif,
        markAllNotifRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used inside AppContextProvider");
  return ctx;
}
