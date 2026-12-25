import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { WeatherProvider, useWeather } from './context/WeatherContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import DashboardPage from './pages/DashboardPage';
import ForecastPage from './pages/ForecastPage';
import FavoritesPage from './pages/FavoritesPage';
import AboutPage from './pages/AboutPage';

function AppShell() {
  const { weatherCategory } = useWeather();

  return (
    <div className={`app-shell bg-${weatherCategory}`}>
      <div className="ambient-orbs" aria-hidden="true">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      <Navbar />

      <main className="main-content">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/forecast" element={<ForecastPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/about" element={<AboutPage />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <WeatherProvider>
        <AppShell />
      </WeatherProvider>
    </BrowserRouter>
  );
}
