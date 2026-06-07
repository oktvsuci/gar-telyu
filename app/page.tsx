"use client";

import { useState } from "react";
import { AppContextProvider, useAppContext, UserRole, AuthUser } from "@/context/AppContext";
import Navbar from "@/components/Navbar";
import MahasiswaView from "@/components/MahasiswaView";
import AdminView from "@/components/AdminView";

// ─── AUTH SHELL ──────────────────────────────────────────────────────────────

type AuthMode = "login" | "register";

const MAHASISWA_DOMAIN = "@student.telkomuniversity.ac.id";
const ADMIN_DOMAIN = "@telkomuniversity.ac.id";

function validateEmail(email: string, role: UserRole): boolean {
  if (role === "mahasiswa") {
    return email.endsWith(MAHASISWA_DOMAIN);
  }
  // Admin: harus domain admin, dan BUKAN domain student
  return (
    email.endsWith(ADMIN_DOMAIN) && !email.endsWith(MAHASISWA_DOMAIN)
  );
}

// Dummy "database" pengguna tersimpan di RAM
interface RegisteredUser {
  nama: string;
  email: string;
  password: string;
  nim?: string;
  role: UserRole;
}

const SEED_USERS: RegisteredUser[] = [
  {
    nama: "Budi Santoso",
    email: "budi@student.telkomuniversity.ac.id",
    password: "budi123",
    nim: "1301210001",
    role: "mahasiswa",
  },
  {
    nama: "Admin GAR",
    email: "admin@telkomuniversity.ac.id",
    password: "admin123",
    role: "admin",
  },
];

function AuthPage() {
  const { login } = useAppContext();

  const [mode, setMode] = useState<AuthMode>("login");
  const [selectedRole, setSelectedRole] = useState<UserRole>("mahasiswa");

  // Shared fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nama, setNama] = useState("");
  const [nim, setNim] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [registeredUsers, setRegisteredUsers] =
    useState<RegisteredUser[]>(SEED_USERS);

  function clearFields() {
    setEmail("");
    setPassword("");
    setNama("");
    setNim("");
    setConfirmPassword("");
    setError("");
  }

  function handleLogin() {
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Email dan password wajib diisi.");
      return;
    }

    if (!validateEmail(email.trim(), selectedRole)) {
      const expectedDomain =
        selectedRole === "mahasiswa" ? MAHASISWA_DOMAIN : ADMIN_DOMAIN;
      setError(
        `Email untuk role "${selectedRole}" harus menggunakan domain ${expectedDomain}`
      );
      return;
    }

    const user = registeredUsers.find(
      (u) =>
        u.email.toLowerCase() === email.trim().toLowerCase() &&
        u.password === password &&
        u.role === selectedRole
    );

    if (!user) {
      setError("Email atau password salah, atau role tidak sesuai.");
      return;
    }

    const authUser: AuthUser = {
      nama: user.nama,
      email: user.email,
      nim: user.nim,
      role: user.role,
    };
    login(authUser);
  }

  function handleRegister() {
    setError("");

    if (!nama.trim() || !email.trim() || !password.trim()) {
      setError("Nama, email, dan password wajib diisi.");
      return;
    }

    if (selectedRole === "mahasiswa" && !nim.trim()) {
      setError("NIM wajib diisi untuk mahasiswa.");
      return;
    }

    if (!validateEmail(email.trim(), selectedRole)) {
      const expectedDomain =
        selectedRole === "mahasiswa" ? MAHASISWA_DOMAIN : ADMIN_DOMAIN;
      setError(
        `Email untuk role "${selectedRole}" harus menggunakan domain ${expectedDomain}`
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Password dan konfirmasi password tidak cocok.");
      return;
    }

    if (password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }

    const exists = registeredUsers.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (exists) {
      setError("Email sudah terdaftar. Silakan login.");
      return;
    }

    const newUser: RegisteredUser = {
      nama: nama.trim(),
      email: email.trim().toLowerCase(),
      password,
      nim: selectedRole === "mahasiswa" ? nim.trim() : undefined,
      role: selectedRole,
    };
    setRegisteredUsers((prev) => [...prev, newUser]);

    // Auto login after register
    const authUser: AuthUser = {
      nama: newUser.nama,
      email: newUser.email,
      nim: newUser.nim,
      role: newUser.role,
    };
    login(authUser);
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      {/* Card */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 w-full max-w-md overflow-hidden">
        {/* Header stripe */}
        <div className="bg-[#a3141f] px-8 py-6 text-center">
          <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center mx-auto mb-3">
            <span className="text-[#a3141f] font-extrabold text-xl">G</span>
          </div>
          <h1 className="text-white font-bold text-xl">
            GAR · Get A Room
          </h1>
          <p className="text-red-200 text-sm mt-0.5">Telkom University</p>
        </div>

        <div className="px-8 py-6">
          {/* Mode toggle */}
          <div
            className="flex rounded-lg overflow-hidden border border-gray-200 mb-5 text-sm font-semibold"
            data-testid="auth-mode-toggle"
          >
            <button
              id="btn-mode-login"
              data-testid="btn-mode-login"
              onClick={() => {
                setMode("login");
                clearFields();
              }}
              className={`flex-1 py-2 transition ${
                mode === "login"
                  ? "bg-[#a3141f] text-white"
                  : "bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              Masuk
            </button>
            <button
              id="btn-mode-register"
              data-testid="btn-mode-register"
              onClick={() => {
                setMode("register");
                clearFields();
              }}
              className={`flex-1 py-2 transition ${
                mode === "register"
                  ? "bg-[#a3141f] text-white"
                  : "bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              Daftar
            </button>
          </div>

          {/* Role selector */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Masuk sebagai
            </label>
            <div
              className="flex rounded-lg overflow-hidden border border-gray-200 text-sm"
              data-testid="role-selector"
            >
              <button
                id="btn-role-mahasiswa"
                data-testid="btn-role-mahasiswa"
                onClick={() => {
                  setSelectedRole("mahasiswa");
                  setEmail("");
                  setError("");
                }}
                className={`flex-1 py-2 transition ${
                  selectedRole === "mahasiswa"
                    ? "bg-[#a3141f] text-white font-semibold"
                    : "bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                👤 Mahasiswa
              </button>
              <button
                id="btn-role-admin"
                data-testid="btn-role-admin"
                onClick={() => {
                  setSelectedRole("admin");
                  setEmail("");
                  setError("");
                }}
                className={`flex-1 py-2 transition ${
                  selectedRole === "admin"
                    ? "bg-[#a3141f] text-white font-semibold"
                    : "bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                🛡 Admin
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              {selectedRole === "mahasiswa"
                ? `Domain: ${MAHASISWA_DOMAIN}`
                : `Domain: ${ADMIN_DOMAIN}`}
            </p>
          </div>

          {/* Error */}
          {error && (
            <div
              id="auth-error-msg"
              data-testid="auth-error-msg"
              className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2 rounded-lg"
            >
              ⚠️ {error}
            </div>
          )}

          {/* Fields */}
          <div className="space-y-3">
            {mode === "register" && (
              <div>
                <label
                  htmlFor="input-auth-nama"
                  className="block text-xs font-semibold text-gray-600 mb-1"
                >
                  Nama Lengkap
                </label>
                <input
                  id="input-auth-nama"
                  data-testid="input-auth-nama"
                  type="text"
                  placeholder="Nama lengkap"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#a3141f]/40"
                />
              </div>
            )}

            {mode === "register" && selectedRole === "mahasiswa" && (
              <div>
                <label
                  htmlFor="input-auth-nim"
                  className="block text-xs font-semibold text-gray-600 mb-1"
                >
                  NIM
                </label>
                <input
                  id="input-auth-nim"
                  data-testid="input-auth-nim"
                  type="text"
                  placeholder="Nomor Induk Mahasiswa"
                  value={nim}
                  onChange={(e) => setNim(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#a3141f]/40"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="input-auth-email"
                className="block text-xs font-semibold text-gray-600 mb-1"
              >
                Email
              </label>
              <input
                id="input-auth-email"
                data-testid="input-auth-email"
                type="email"
                placeholder={
                  selectedRole === "mahasiswa"
                    ? "nim@student.telkomuniversity.ac.id"
                    : "nama@telkomuniversity.ac.id"
                }
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#a3141f]/40"
              />
            </div>

            <div>
              <label
                htmlFor="input-auth-password"
                className="block text-xs font-semibold text-gray-600 mb-1"
              >
                Password
              </label>
              <input
                id="input-auth-password"
                data-testid="input-auth-password"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#a3141f]/40"
              />
            </div>

            {mode === "register" && (
              <div>
                <label
                  htmlFor="input-auth-confirm"
                  className="block text-xs font-semibold text-gray-600 mb-1"
                >
                  Konfirmasi Password
                </label>
                <input
                  id="input-auth-confirm"
                  data-testid="input-auth-confirm"
                  type="password"
                  placeholder="Ulangi password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#a3141f]/40"
                />
              </div>
            )}
          </div>

          {/* Submit */}
          <button
            id={mode === "login" ? "btn-login" : "btn-register"}
            data-testid={mode === "login" ? "btn-login" : "btn-register"}
            onClick={mode === "login" ? handleLogin : handleRegister}
            className="mt-5 w-full bg-[#a3141f] hover:bg-[#7f1016] text-white font-semibold py-2.5 rounded-lg transition text-sm"
          >
            {mode === "login" ? "Masuk" : "Daftar & Masuk"}
          </button>

          {/* Hint akun demo */}
          <div className="mt-4 bg-gray-50 rounded-lg p-3 text-xs text-gray-500 border border-gray-100">
            <p className="font-semibold text-gray-600 mb-1">Akun Demo:</p>
            <p>
              🎓 Mahasiswa: <strong>budi@student.telkomuniversity.ac.id</strong>{" "}
              / <strong>budi123</strong>
            </p>
            <p>
              🛡 Admin: <strong>admin@telkomuniversity.ac.id</strong> /{" "}
              <strong>admin123</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── DASHBOARD ───────────────────────────────────────────────────────────────

function Dashboard() {
  const { authUser } = useAppContext();
  const [activeView, setActiveView] = useState<UserRole>(
    authUser?.role ?? "mahasiswa"
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar activeView={activeView} onChangeView={setActiveView} />
      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeView === "mahasiswa" ? <MahasiswaView /> : <AdminView />}
      </main>
      <footer className="mt-12 border-t border-gray-100 py-6 text-center text-xs text-gray-400">
        GAR — Get A Room | Telkom University · Sistem Peminjaman Ruangan · Demo
        Mode
      </footer>
    </div>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────

function AppInner() {
  const { authUser } = useAppContext();
  return authUser ? <Dashboard /> : <AuthPage />;
}

export default function Page() {
  return (
    <AppContextProvider>
      <AppInner />
    </AppContextProvider>
  );
}
