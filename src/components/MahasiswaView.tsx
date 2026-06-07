"use client";

import { useState, useMemo } from "react";
import { useAppContext, Booking } from "@/context/AppContext";

const today = new Date().toISOString().split("T")[0];

function timeToMin(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export default function MahasiswaView() {
  const { authUser, rooms, bookings, addBooking, cancelBooking } =
    useAppContext();

  // ── Form state ──
  const [namaUser, setNamaUser] = useState(authUser?.nama ?? "");
  const [nim, setNim] = useState(authUser?.nim ?? "");
  const [selectedRoomId, setSelectedRoomId] = useState(
    rooms.find((r) => r.isAvailable)?.id ?? ""
  );
  const [tanggal, setTanggal] = useState(today);
  const [jamMulai, setJamMulai] = useState("08:00");
  const [jamSelesai, setJamSelesai] = useState("10:00");
  const [keperluan, setKeperluan] = useState("");
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId);

  // Only show mahasiswa's own bookings
  const myBookings = useMemo(
    () =>
      bookings.filter(
        (b) => b.email === authUser?.email || b.nim === authUser?.nim
      ),
    [bookings, authUser]
  );

  // Bookings Approved hari ini (for availability grid)
  const approvedToday = useMemo(
    () =>
      bookings.filter((b) => b.status === "Approved" && b.tanggal === today),
    [bookings]
  );

  function getApprovedSlotsForRoom(nomorRuangan: string): Booking[] {
    return approvedToday.filter((b) => b.nomorRuangan === nomorRuangan);
  }

  function handleSubmit() {
    setFormError("");
    setFormSuccess("");

    if (!namaUser.trim() || !nim.trim()) {
      setFormError("Nama dan NIM wajib diisi.");
      return;
    }
    if (!selectedRoom) {
      setFormError("Pilih ruangan terlebih dahulu.");
      return;
    }
    if (!selectedRoom.isAvailable) {
      setFormError("Ruangan yang dipilih sedang tidak tersedia.");
      return;
    }
    if (!tanggal) {
      setFormError("Tanggal wajib diisi.");
      return;
    }
    if (timeToMin(jamSelesai) <= timeToMin(jamMulai)) {
      setFormError("Jam selesai harus lebih besar dari jam mulai.");
      return;
    }
    if (!keperluan.trim()) {
      setFormError("Keperluan tidak boleh kosong.");
      return;
    }

    addBooking({
      namaUser: namaUser.trim(),
      nim: nim.trim(),
      email: authUser?.email ?? "",
      nomorRuangan: selectedRoom.nomorRuangan,
      namaGedung: selectedRoom.namaGedung,
      tanggal,
      jamMulai,
      jamSelesai,
      keperluan: keperluan.trim(),
      status: "Pending",
    });

    setKeperluan("");
    setFormSuccess("Pengajuan berhasil dikirim! Menunggu persetujuan Admin.");
  }

  const statusBadge: Record<string, string> = {
    Pending:
      "bg-yellow-100 text-yellow-800 border border-yellow-300",
    Approved:
      "bg-green-100 text-green-800 border border-green-300",
    Rejected:
      "bg-red-100 text-red-800 border border-red-300",
  };

  const statusLabel: Record<string, string> = {
    Pending: "Menunggu",
    Approved: "Disetujui",
    Rejected: "Ditolak",
  };

  return (
    <div className="space-y-8">
      {/* ── Info banner ── */}
      <div
        className="bg-white rounded-xl border-l-4 border-[#a3141f] px-5 py-3 shadow-sm"
        data-testid="mahasiswa-banner"
      >
        <p className="font-semibold text-gray-800">
          Selamat datang, {authUser?.nama}
        </p>
        <p className="text-sm text-gray-500">
          {authUser?.nim ? `NIM: ${authUser.nim} · ` : ""}
          {authUser?.email}
        </p>
      </div>

      {/* ── BOOKING FORM ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span className="w-1 h-5 rounded bg-[#a3141f] inline-block" />
          Formulir Pengajuan Peminjaman
        </h2>

        {formError && (
          <div
            id="booking-form-error"
            data-testid="booking-form-error"
            className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2 rounded-lg"
          >
            ⚠️ {formError}
          </div>
        )}
        {formSuccess && (
          <div
            id="booking-form-success"
            data-testid="booking-form-success"
            className="mb-4 bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-2 rounded-lg"
          >
            ✅ {formSuccess}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Nama */}
          <div>
            <label
              htmlFor="input-nama"
              className="block text-xs font-semibold text-gray-600 mb-1"
            >
              Nama Lengkap
            </label>
            <input
              id="input-nama"
              data-testid="input-nama"
              type="text"
              value={namaUser}
              onChange={(e) => setNamaUser(e.target.value)}
              placeholder="Nama lengkap"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#a3141f]/40"
            />
          </div>

          {/* NIM */}
          <div>
            <label
              htmlFor="input-nim"
              className="block text-xs font-semibold text-gray-600 mb-1"
            >
              NIM
            </label>
            <input
              id="input-nim"
              data-testid="input-nim"
              type="text"
              value={nim}
              onChange={(e) => setNim(e.target.value)}
              placeholder="NIM mahasiswa"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#a3141f]/40"
            />
          </div>

          {/* Ruangan */}
          <div>
            <label
              htmlFor="select-ruangan"
              className="block text-xs font-semibold text-gray-600 mb-1"
            >
              Ruangan
            </label>
            <select
              id="select-ruangan"
              data-testid="select-ruangan"
              value={selectedRoomId}
              onChange={(e) => setSelectedRoomId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#a3141f]/40"
            >
              {rooms.map((r) => (
                <option
                  key={r.id}
                  value={r.id}
                  disabled={!r.isAvailable}
                >
                  {r.nomorRuangan} — {r.namaGedung.split("(")[0].trim()}
                  {!r.isAvailable ? " (Tidak Tersedia)" : ""}
                </option>
              ))}
            </select>
            {selectedRoom && (
              <p className="text-xs text-gray-400 mt-1">
                Kapasitas: {selectedRoom.kapasitas} orang ·{" "}
                {selectedRoom.fasilitas.join(", ")}
              </p>
            )}
          </div>

          {/* Tanggal */}
          <div>
            <label
              htmlFor="input-tanggal"
              className="block text-xs font-semibold text-gray-600 mb-1"
            >
              Tanggal
            </label>
            <input
              id="input-tanggal"
              data-testid="input-tanggal"
              type="date"
              value={tanggal}
              min={today}
              onChange={(e) => setTanggal(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#a3141f]/40"
            />
          </div>

          {/* Jam Mulai */}
          <div>
            <label
              htmlFor="input-jam-mulai"
              className="block text-xs font-semibold text-gray-600 mb-1"
            >
              Jam Mulai
            </label>
            <input
              id="input-jam-mulai"
              data-testid="input-jam-mulai"
              type="time"
              value={jamMulai}
              onChange={(e) => setJamMulai(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#a3141f]/40"
            />
          </div>

          {/* Jam Selesai */}
          <div>
            <label
              htmlFor="input-jam-selesai"
              className="block text-xs font-semibold text-gray-600 mb-1"
            >
              Jam Selesai
            </label>
            <input
              id="input-jam-selesai"
              data-testid="input-jam-selesai"
              type="time"
              value={jamSelesai}
              onChange={(e) => setJamSelesai(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#a3141f]/40"
            />
          </div>

          {/* Keperluan */}
          <div className="sm:col-span-2">
            <label
              htmlFor="input-keperluan"
              className="block text-xs font-semibold text-gray-600 mb-1"
            >
              Keperluan
            </label>
            <textarea
              id="input-keperluan"
              data-testid="input-keperluan"
              value={keperluan}
              onChange={(e) => setKeperluan(e.target.value)}
              rows={2}
              placeholder="Contoh: Rapat UKM, Seminar, dll."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#a3141f]/40 resize-none"
            />
          </div>
        </div>

        <button
          id="btn-submit-booking"
          data-testid="btn-submit-booking"
          onClick={handleSubmit}
          className="mt-4 bg-[#a3141f] hover:bg-[#7f1016] text-white text-sm font-semibold px-6 py-2 rounded-lg transition"
        >
          Kirim Pengajuan
        </button>
      </div>

      {/* ── RIWAYAT PEMINJAMAN ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span className="w-1 h-5 rounded bg-[#a3141f] inline-block" />
          Riwayat Peminjaman Saya
        </h2>

        {myBookings.length === 0 ? (
          <p
            className="text-sm text-gray-400"
            data-testid="riwayat-empty"
          >
            Belum ada pengajuan.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm"
              id="tabel-riwayat"
              data-testid="tabel-riwayat"
            >
              <thead>
                <tr className="text-left text-xs text-gray-500 uppercase border-b">
                  <th className="pb-2 pr-3">Ruangan</th>
                  <th className="pb-2 pr-3">Tanggal</th>
                  <th className="pb-2 pr-3">Jam</th>
                  <th className="pb-2 pr-3">Keperluan</th>
                  <th className="pb-2 pr-3">Status</th>
                  <th className="pb-2">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {myBookings.map((b) => (
                  <tr
                    key={b.id}
                    data-testid={`row-booking-${b.id}`}
                    className="hover:bg-gray-50"
                  >
                    <td className="py-2 pr-3 font-medium text-gray-800">
                      <div>{b.nomorRuangan}</div>
                      <div className="text-xs text-gray-400">
                        {b.namaGedung.split("(")[0].trim()}
                      </div>
                    </td>
                    <td className="py-2 pr-3 text-gray-600">{b.tanggal}</td>
                    <td className="py-2 pr-3 text-gray-600 whitespace-nowrap">
                      {b.jamMulai}–{b.jamSelesai}
                    </td>
                    <td className="py-2 pr-3 text-gray-600 max-w-[140px] truncate">
                      {b.keperluan}
                    </td>
                    <td className="py-2 pr-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusBadge[b.status]}`}
                        data-testid={`status-badge-${b.id}`}
                      >
                        {statusLabel[b.status]}
                      </span>
                    </td>
                    <td className="py-2">
                      <button
                        id={`btn-cancel-${b.id}`}
                        data-testid={`btn-cancel-${b.id}`}
                        disabled={b.status !== "Pending"}
                        onClick={() => cancelBooking(b.id)}
                        className={`px-2 py-1 rounded text-xs font-medium transition ${
                          b.status === "Pending"
                            ? "bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                            : "bg-gray-100 text-gray-400 cursor-not-allowed"
                        }`}
                      >
                        Cancel
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── KALENDER KETERSEDIAAN ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span className="w-1 h-5 rounded bg-[#a3141f] inline-block" />
          Ketersediaan Ruangan — Hari Ini ({today})
        </h2>

        <div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
          id="grid-ketersediaan"
          data-testid="grid-ketersediaan"
        >
          {rooms.map((r) => {
            const slots = getApprovedSlotsForRoom(r.nomorRuangan);
            const unavail = !r.isAvailable;
            return (
              <div
                key={r.id}
                data-testid={`room-card-${r.id}`}
                className={`rounded-xl border-2 p-3 flex flex-col gap-1 ${
                  unavail
                    ? "border-gray-200 bg-gray-50"
                    : slots.length > 0
                    ? "border-orange-200 bg-orange-50"
                    : "border-green-200 bg-green-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-700">
                    {r.nomorRuangan}
                  </span>
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      unavail
                        ? "bg-gray-400"
                        : slots.length > 0
                        ? "bg-orange-400"
                        : "bg-green-500"
                    }`}
                  />
                </div>
                <p className="text-xs text-gray-500 truncate">
                  {r.namaGedung.split("(")[0].trim()}
                </p>
                <p className="text-xs font-medium mt-0.5">
                  {unavail ? (
                    <span className="text-gray-500">
                      {r.catatan ?? "Tidak Tersedia"}
                    </span>
                  ) : slots.length === 0 ? (
                    <span className="text-green-600">Kosong</span>
                  ) : (
                    <span className="text-orange-600">
                      {slots.map((s) => `${s.jamMulai}–${s.jamSelesai}`).join(", ")}
                    </span>
                  )}
                </p>
                <p className="text-xs text-gray-400">
                  Kapasitas: {r.kapasitas} org
                </p>
              </div>
            );
          })}
        </div>

        <div className="flex gap-4 mt-4 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block" />
            Kosong
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-400 inline-block" />
            Terpakai (Approved)
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-gray-400 inline-block" />
            Tidak Tersedia
          </span>
        </div>
      </div>
    </div>
  );
}
