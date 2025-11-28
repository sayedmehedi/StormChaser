import Config from 'react-native-config';

// Environment configuration with type safety
interface AppConfig {
  openWeatherMapApiKey: string;
  openWeatherMapBaseUrl: string;
  stormUpdateInterval: number; // milliseconds
  weatherApiDebounceMs: number; // milliseconds for debouncing API calls
}

const config: AppConfig = {
  openWeatherMapApiKey: Config.OPENWEATHERMAP_API_KEY || '',
  openWeatherMapBaseUrl: 'https://api.openweathermap.org/data/2.5',
  stormUpdateInterval: 2000, // 2 seconds as per requirement
  weatherApiDebounceMs: 1000, // 1 second debounce as per requirement
};

// Validate required configuration
export const validateConfig = (): boolean => {
  if (!config.openWeatherMapApiKey) {
    console.warn(
      'OpenWeatherMap API key is not set. Please add OPENWEATHERMAP_API_KEY to your .env file.',
    );
    return false;
  }
  return true;
};

export default config;

