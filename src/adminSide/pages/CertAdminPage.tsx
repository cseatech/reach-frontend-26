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
    <div className="flex-1 pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto font-admin flex flex-col space-y-6 sm:space-y-8">
      {/* Top Header Navigation Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#262626] pb-4">
        <button
          onClick={() => navigate("/")}
          className="min-h-11 bg-black hover:bg-white border border-[#404040] hover:border-white text-neutral-200 hover:text-black px-4 sm:px-5 py-2.5 text-xs font-bold font-admin tracking-wider uppercase flex items-center gap-2 cursor-pointer transition-colors shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>BACK TO HOME</span>
        </button>

        {token && (
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-black border border-[#404040] text-neutral-200 text-xs font-admin font-semibold">
              <span className="w-2 h-2 bg-white" />
              <span>CERT ADMIN AUTHORIZED</span>
            </div>
            <button
              onClick={handleLogout}
              className="min-h-11 px-4 py-1.5 text-xs font-admin font-bold text-red-300 bg-red-950/30 hover:bg-red-600 border border-red-500/60 hover:border-red-400 hover:text-white transition-colors cursor-pointer flex items-center gap-2"
              title="Logout from Certificate Admin"
            >
              <LogOut className="w-3.5 h-3.5" />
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
