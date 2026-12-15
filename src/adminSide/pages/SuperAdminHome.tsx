import AdminNav from '../components/eventAdmin/AdminNav';
import {Link} from 'react-router-dom';
export const SuperAdminHome = () => {

  return (
    <div className="space-y-8 font-inter">
      <AdminNav
      />
      <div className="flex flex-col items-center justify-center py-12 text-center font-mono text-xl gap-5">
      <Link to="/superadmin/stats" >
      <div className="text-black hover:text-blue-300 bg-white rounded-b-sm">
        stats
        </div>
      </Link>
      <Link to="/superadmin/events" >
      <div className="text-black hover:text-blue-300 bg-white rounded-b-sm">

        events
      </div>
      </Link>
      </div>
    </div>
  );
}
