import AdminNav from '../components/eventAdmin/AdminNav';
import {Link} from 'react-router-dom';
export const SuperAdminHome = () => {

  return (
    <div className="space-y-8 font-admin">
      <AdminNav />
      <div className="flex flex-col items-center justify-center py-12 text-center font-admin gap-4 max-w-md mx-auto w-full px-4">
        <Link
          to="/superadmin/stats"
          className="w-full min-h-12 flex items-center justify-center px-6 py-4 text-sm font-admin font-bold uppercase tracking-wider text-black bg-cyan-400 border border-cyan-300 hover:bg-cyan-300 transition-colors"
        >
          Stats
        </Link>
        <Link
          to="/superadmin/events"
          className="w-full min-h-12 flex items-center justify-center px-6 py-4 text-sm font-admin font-bold uppercase tracking-wider text-neutral-100 bg-[#141414] border border-[#404040] hover:bg-white hover:text-black hover:border-white transition-colors"
        >
          Events
        </Link>
      </div>
    </div>
  );
}
