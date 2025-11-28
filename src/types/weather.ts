import {z} from 'zod';

// Zod schema for OpenWeatherMap Current Weather API response
export const WeatherMainSchema = z.object({
  temp: z.number(),
  feels_like: z.number(),
  temp_min: z.number(),
  temp_max: z.number(),
  pressure: z.number(),
  humidity: z.number(),
});

export const WeatherWindSchema = z.object({
  speed: z.number(),
  deg: z.number(),
  gust: z.number().optional(),
});

export const WeatherConditionSchema = z.object({
  id: z.number(),
  main: z.string(),
  description: z.string(),
  icon: z.string(),
});

export const WeatherCoordSchema = z.object({
  lon: z.number(),
  lat: z.number(),
});

export const WeatherSysSchema = z.object({
  country: z.string().optional(),
  sunrise: z.number().optional(),
  sunset: z.number().optional(),
});

export const OpenWeatherMapResponseSchema = z.object({
  coord: WeatherCoordSchema,
  weather: z.array(WeatherConditionSchema),
  main: WeatherMainSchema,
  wind: WeatherWindSchema,
  name: z.string(),
  sys: WeatherSysSchema.optional(),
  dt: z.number(),
  timezone: z.number(),
  cod: z.number(),
});

// TypeScript types derived from Zod schemas
export type WeatherMain = z.infer<typeof WeatherMainSchema>;
export type WeatherWind = z.infer<typeof WeatherWindSchema>;
export type WeatherCondition = z.infer<typeof WeatherConditionSchema>;
export type WeatherCoord = z.infer<typeof WeatherCoordSchema>;
export type OpenWeatherMapResponse = z.infer<typeof OpenWeatherMapResponseSchema>;

// Parsed weather data for UI display
export interface WeatherDisplayData {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  areaName: string;
  description: string;
  icon: string;
  country?: string;
}

// Coordinate type for map interactions
export interface Coordinate {
  latitude: number;
  longitude: number;
}

