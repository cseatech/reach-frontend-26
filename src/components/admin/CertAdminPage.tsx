import { useState } from 'react';
import { LogOut, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import CertAdminLogin from './CertAdminLogin';
import CertAdminDashboard from './CertAdminDashboard';
import '../../styles/certAdmin.css';

export default function CertAdminPage() {
  const navigate = useNavigate();
  const [token, setToken] = useState<string | null>(() => {
    const saved = localStorage.getItem('cert_admin_token');
    return saved && saved !== 'undefined' && saved !== 'null' && saved.trim() !== '' ? saved : null;
  });

  const handleLoginSuccess = (newToken: string) => {
    localStorage.setItem('cert_admin_token', newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('cert_admin_token');
    setToken(null);
  };

  return (
    <div className="cert-admin-root pt-20 sm:pt-24 pb-16 px-3 sm:px-6 lg:px-8">
      {/* Sub Header / Action Bar */}
      <div className="max-w-7xl mx-auto w-full mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <button
          onClick={() => navigate('/')}
          className="btn-pill-outline px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold tracking-wider uppercase flex items-center gap-2 cursor-pointer hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_15px_rgba(0,240,255,0.15)] shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
          <span>BACK TO HOME</span>
        </button>

        {token && (
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <span className="status-badge text-[10px] sm:text-xs py-1 px-2.5 sm:py-1.5 sm:px-3">
              <span className="status-dot"></span>
              <span className="hidden xs:inline">CERT ADMIN</span> AUTHORIZED
            </span>
            <button onClick={handleLogout} className="btn-logout text-[11px] sm:text-xs py-1 px-2.5 sm:py-1.5 sm:px-3">
              <LogOut className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>

      <main className="cert-main-content">
        {!token ? (
          <CertAdminLogin onLoginSuccess={handleLoginSuccess} />
        ) : (
          <CertAdminDashboard token={token} onLogout={handleLogout} />
        )}
      </main>
    </div>
  );
}
