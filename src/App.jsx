import { Routes, Route, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Moon, Sun, Truck } from "lucide-react";
import HomePage from "./pages/HomePage";
import TripResultPage from "./pages/TripResultPage";

function useDarkMode() {
  const [dark, setDark] = useState(() => {
    if (typeof window === "undefined") return false;
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);
  return [dark, setDark];
}

function Nav() {
  const [dark, setDark] = useDarkMode();
  return (
    <header className="sticky top-0 z-40 bg-white/70 dark:bg-slate-950/70 backdrop-blur border-b border-slate-200/70 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="h-8 w-8 rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 grid place-items-center text-white">
            <Truck className="h-4 w-4" />
          </span>
          Spotter AI
        </Link>
        <button
          onClick={() => setDark(!dark)}
          className="btn-ghost h-9 w-9 p-0"
          title={dark ? "Light mode" : "Dark mode"}
        >
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <div className="min-h-full">
      <Nav />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/trips/:id" element={<TripResultPage />} />
      </Routes>
    </div>
  );
}
