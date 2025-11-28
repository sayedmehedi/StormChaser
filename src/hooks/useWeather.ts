import {useState, useCallback, useRef, useEffect} from 'react';
import {Coordinate, WeatherDisplayData} from '../types';
import {weatherApi, WeatherApiError} from '../services';
import config from '../config';

interface UseWeatherResult {
  weatherData: WeatherDisplayData | null;
  isLoading: boolean;
  error: string | null;
  fetchWeather: (coordinate: Coordinate) => void;
  clearWeather: () => void;
  lastFetchedCoordinate: Coordinate | null;
}

/**
 * Custom hook for fetching weather data with built-in debouncing
 *
 * Implements rate limiting to prevent API spam as per OWM requirements.
 * Limits to 1 call per second (configurable via weatherApiDebounceMs).
 */
export function useWeather(): UseWeatherResult {
  const [weatherData, setWeatherData] = useState<WeatherDisplayData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFetchedCoordinate, setLastFetchedCoordinate] =
    useState<Coordinate | null>(null);

  // Track last fetch time for throttling
  const lastFetchTimeRef = useRef<number>(0);
  const pendingFetchRef = useRef<NodeJS.Timeout | null>(null);

  // Cleanup pending fetch on unmount
  useEffect(() => {
    return () => {
      if (pendingFetchRef.current) {
        clearTimeout(pendingFetchRef.current);
      }
    };
  }, []);

  const executeFetch = useCallback(async (coordinate: Coordinate) => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await weatherApi.getCurrentWeather(coordinate);
      setWeatherData(data);
      setLastFetchedCoordinate(coordinate);
      lastFetchTimeRef.current = Date.now();
    } catch (err) {
      if (err instanceof WeatherApiError) {
        setError(err.message);
      } else {
        setError('Failed to fetch weather data. Please try again.');
      }
      setWeatherData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchWeather = useCallback(
    (coordinate: Coordinate) => {
      // Clear any pending fetch
      if (pendingFetchRef.current) {
        clearTimeout(pendingFetchRef.current);
        pendingFetchRef.current = null;
      }

      const now = Date.now();
      const timeSinceLastFetch = now - lastFetchTimeRef.current;
      const debounceMs = config.weatherApiDebounceMs;

      if (timeSinceLastFetch >= debounceMs) {
        // Enough time has passed, fetch immediately
        executeFetch(coordinate);
      } else {
        // Schedule fetch after remaining debounce time
        const remainingTime = debounceMs - timeSinceLastFetch;
        setIsLoading(true); // Show loading state immediately

        pendingFetchRef.current = setTimeout(() => {
          executeFetch(coordinate);
          pendingFetchRef.current = null;
        }, remainingTime);
      }
    },
    [executeFetch],
  );

  const clearWeather = useCallback(() => {
    if (pendingFetchRef.current) {
      clearTimeout(pendingFetchRef.current);
      pendingFetchRef.current = null;
    }
    setWeatherData(null);
    setError(null);
    setIsLoading(false);
    setLastFetchedCoordinate(null);
  }, []);

  return {
    weatherData,
    isLoading,
    error,
    fetchWeather,
    clearWeather,
    lastFetchedCoordinate,
  };
}

