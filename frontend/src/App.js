import "@/App.css";
import "@/index.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Pages
import AcceptanceLetter from "./pages/AcceptanceLetter";
import Register from "./pages/Register";
import Sorting from "./pages/Sorting";
import Wand from "./pages/Wand";
import Dashboard from "./pages/Dashboard";
import Class from "./pages/Class";
import Cards from "./pages/Cards";
import Collection from "./pages/Collection";
import Leaderboard from "./pages/Leaderboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AcceptanceLetter />} />
        <Route path="/register" element={<Register />} />
        <Route path="/sorting" element={<Sorting />} />
        <Route path="/wand" element={<Wand />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/class/:className" element={<Class />} />
        <Route path="/cards" element={<Cards />} />
        <Route path="/collection" element={<Collection />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
