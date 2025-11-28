import {z} from 'zod';

// Storm severity levels
export enum StormSeverity {
  WATCH = 'WATCH', // Yellow - less severe
  WARNING = 'WARNING', // Red - more severe
}

// Zod schema for Storm Cell data
export const StormCellSchema = z.object({
  id: z.string(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  severity: z.nativeEnum(StormSeverity),
  speed: z.number().positive(), // km/h
  direction: z.number().min(0).max(360), // degrees
  name: z.string().optional(),
});

export const StormCellsUpdateSchema = z.object({
  timestamp: z.number(),
  cells: z.array(StormCellSchema),
});

// TypeScript types derived from Zod schemas
export type StormCell = z.infer<typeof StormCellSchema>;
export type StormCellsUpdate = z.infer<typeof StormCellsUpdateSchema>;

// Storm marker display properties
export interface StormMarkerProps {
  cell: StormCell;
  onPress?: (cell: StormCell) => void;
}

// Color mapping for severity levels
export const SEVERITY_COLORS: Record<StormSeverity, string> = {
  [StormSeverity.WATCH]: '#FFD700', // Yellow/Gold
  [StormSeverity.WARNING]: '#FF4444', // Red
};

