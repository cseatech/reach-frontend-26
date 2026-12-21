import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Footer } from "./Footer";

interface PageWrapperProps {
  children: React.ReactNode;
}

export function PageWrapper({ children }: PageWrapperProps) {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <div className="relative min-h-screen text-slate-100 flex flex-col justify-between">
      <main className="relative z-10 flex-1 flex flex-col">{children}</main>
      {location.pathname !== "/" && <Footer />}
    </div>
  );
}