import axios, {AxiosError, AxiosInstance} from 'axios';
import {
  OpenWeatherMapResponse,
  OpenWeatherMapResponseSchema,
  WeatherDisplayData,
  Coordinate,
} from '../types';
import config from '../config';

/**
 * Custom error class for weather API errors
 */
export class WeatherApiError extends Error {
  public statusCode?: number;
  public isNetworkError: boolean;

  constructor(message: string, statusCode?: number, isNetworkError = false) {
    super(message);
    this.name = 'WeatherApiError';
    this.statusCode = statusCode;
    this.isNetworkError = isNetworkError;
  }
}

/**
 * Weather API service for fetching weather data from OpenWeatherMap
 */
class WeatherApiService {
  private axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: config.openWeatherMapBaseUrl,
      timeout: 10000, // 10 second timeout
    });
  }

  /**
   * Fetch current weather data for given coordinates
   *
   * @param coordinate - The latitude and longitude to fetch weather for
   * @returns Promise with weather display data
   * @throws WeatherApiError on failure
   */
  public async getCurrentWeather(
    coordinate: Coordinate,
  ): Promise<WeatherDisplayData> {
    try {
      const response = await this.axiosInstance.get<OpenWeatherMapResponse>(
        '/weather',
        {
          params: {
            lat: coordinate.latitude,
            lon: coordinate.longitude,
            appid: config.openWeatherMapApiKey,
            units: 'metric', // Use metric units (Celsius, m/s)
          },
        },
      );

      // Validate response with Zod
      const validatedData = OpenWeatherMapResponseSchema.parse(response.data);

      // Transform to display format
      return this.transformToDisplayData(validatedData);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Transform raw API response to display-friendly format
   */
  private transformToDisplayData(
    data: OpenWeatherMapResponse,
  ): WeatherDisplayData {
    const weatherCondition = data.weather[0];

    return {
      temperature: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      humidity: data.main.humidity,
      windSpeed: Math.round(data.wind.speed * 10) / 10, // Round to 1 decimal
      areaName: data.name || 'Unknown Location',
      description: weatherCondition?.description || 'No description',
      icon: weatherCondition?.icon || '01d',
      country: data.sys?.country,
    };
  }

  /**
   * Handle and transform errors to WeatherApiError
   */
  private handleError(error: unknown): WeatherApiError {
    // Axios error
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;

      // Network error (no response)
      if (!axiosError.response) {
        return new WeatherApiError(
          'Network error. Please check your internet connection.',
          undefined,
          true,
        );
      }

      const statusCode = axiosError.response.status;

      // Handle specific HTTP status codes
      switch (statusCode) {
        case 401:
          return new WeatherApiError(
            'Invalid API key. Please check your configuration.',
            statusCode,
          );
        case 404:
          return new WeatherApiError(
            'Location not found. Please try a different location.',
            statusCode,
          );
        case 429:
          return new WeatherApiError(
            'Too many requests. Please wait a moment and try again.',
            statusCode,
          );
        case 500:
        case 502:
        case 503:
          return new WeatherApiError(
            'Weather service is temporarily unavailable. Please try again later.',
            statusCode,
          );
        default:
          return new WeatherApiError(
            `Weather data unavailable (Error ${statusCode})`,
            statusCode,
          );
      }
    }

    // Zod validation error
    if (error instanceof Error && error.name === 'ZodError') {
      return new WeatherApiError(
        'Received invalid data from weather service.',
        undefined,
      );
    }

    // Generic error
    if (error instanceof Error) {
      return new WeatherApiError(error.message);
    }

    return new WeatherApiError('An unexpected error occurred.');
  }

  /**
   * Check if API key is configured
   */
  public isConfigured(): boolean {
    return Boolean(config.openWeatherMapApiKey);
  }
}

// Export singleton instance
export const weatherApi = new WeatherApiService();

