import { useWeather } from '../context/WeatherContext';
import SearchBar from '../components/SearchBar';
import ErrorBanner from '../components/ErrorBanner';
import LoadingState from '../components/LoadingState';
import CurrentWeatherCard from '../components/CurrentWeatherCard';
import WeatherDetailsGrid from '../components/WeatherDetailsGrid';
import HourlyForecast from '../components/HourlyForecast';
import WeeklyForecastList from '../components/WeeklyForecastList';

export default function DashboardPage() {
  const { weather, loading } = useWeather();

  return (
    <div className="container">
      <SearchBar />
      <ErrorBanner />

      {loading && !weather ? (
        <LoadingState />
      ) : (
        weather && (
          <>
            <div className="dashboard-grid">
              <CurrentWeatherCard />
              <WeatherDetailsGrid />
            </div>
            <HourlyForecast />
            <WeeklyForecastList showViewAll />
          </>
        )
      )}
    </div>
  );
}
