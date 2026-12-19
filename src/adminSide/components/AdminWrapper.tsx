import { Outlet } from "react-router-dom";

/**
 * Layout wrapper for admin and superadmin routes without the public Navbar or Footer.
 */
export function AdminWrapper() {
  return (
    <div className="relative min-h-screen flex flex-col">
      <main className="relative z-10 flex-1 flex flex-col">
        <Outlet />
      </main>
    </div>
  );
}
