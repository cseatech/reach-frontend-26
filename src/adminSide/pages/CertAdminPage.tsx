import { useState } from "react";
import { LogOut, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import CertAdminLogin from "../components/certAdmin/CertAdminLogin";
import CertAdminDashboard from "../components/certAdmin/CertAdminDashboard";

export default function CertAdminPage() {
  const navigate = useNavigate();
  const [token, setToken] = useState<string | null>(() => {
    const saved = localStorage.getItem("cert_admin_token");
    return saved &&
      saved !== "undefined" &&
      saved !== "null" &&
      saved.trim() !== ""
      ? saved
      : null;
  });

  const handleLoginSuccess = (newToken: string) => {
    localStorage.setItem("cert_admin_token", newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem("cert_admin_token");
    setToken(null);
  };

  return (
    <div className="flex-1 pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto font-inter flex flex-col space-y-6 sm:space-y-8">
      {/* Top Header Navigation Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-cyan-500/30 pb-4">
        <button
          onClick={() => navigate("/")}
          className="btn-pill-outline px-4 sm:px-5 py-2.5 rounded-full text-xs font-bold font-outfit tracking-wider uppercase flex items-center gap-2 cursor-pointer hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_15px_rgba(0,240,255,0.2)] shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
          <span>BACK TO HOME</span>
        </button>

        {token && (
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/50 text-cyan-300 text-xs font-mono font-semibold shadow-[0_0_15px_rgba(0,240,255,0.2)]">
              <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#00f0ff] animate-pulse" />
              <span>CERT ADMIN AUTHORIZED</span>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-1.5 rounded-full text-xs font-mono font-bold text-rose-300 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 hover:border-rose-400 hover:text-white transition-all cursor-pointer flex items-center gap-2 shadow-[0_0_15px_rgba(244,63,94,0.2)] hover:shadow-[0_0_20px_rgba(244,63,94,0.35)]"
              title="Logout from Certificate Admin"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span>LOGOUT</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <main className="flex-1 w-full">
        {!token ? (
          <CertAdminLogin onLoginSuccess={handleLoginSuccess} />
        ) : (
          <CertAdminDashboard token={token} onLogout={handleLogout} />
        )}
      </main>
    </div>
  );
}
