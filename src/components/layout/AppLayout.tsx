import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SkipToContent } from "./SkipToContent";

export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-paper dark:bg-paper-dark">
      <SkipToContent />
      <Navbar />
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
