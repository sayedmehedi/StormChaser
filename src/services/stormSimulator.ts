import {StormCell, StormSeverity, StormCellsUpdate} from '../types';
import config from '../config';

type StormUpdateCallback = (update: StormCellsUpdate) => void;

/**
 * Simulated WebSocket service for storm cell tracking.
 * Emits 3 storm cell coordinates every 2 seconds with varying severity levels.
 *
 * This simulates what would normally come from a real WebSocket connection
 * to a weather tracking service.
 */
class StormSimulatorService {
  private intervalId: NodeJS.Timeout | null = null;
  private subscribers: Set<StormUpdateCallback> = new Set();
  private stormCells: StormCell[] = [];
  private isRunning = false;

  constructor() {
    this.initializeStormCells();
  }

  /**
   * Initialize 3 storm cells with random positions in the US region
   */
  private initializeStormCells(): void {
    const baseLatitude = 35.0; // Central US latitude
    const baseLongitude = -98.0; // Central US longitude

    this.stormCells = [
      {
        id: 'storm-1',
        latitude: baseLatitude + Math.random() * 5 - 2.5,
        longitude: baseLongitude + Math.random() * 10 - 5,
        severity: StormSeverity.WARNING,
        speed: 45 + Math.random() * 30,
        direction: Math.random() * 360,
        name: 'Cell Alpha',
      },
      {
        id: 'storm-2',
        latitude: baseLatitude + Math.random() * 5 - 2.5,
        longitude: baseLongitude + Math.random() * 10 - 5,
        severity: StormSeverity.WATCH,
        speed: 30 + Math.random() * 20,
        direction: Math.random() * 360,
        name: 'Cell Beta',
      },
      {
        id: 'storm-3',
        latitude: baseLatitude + Math.random() * 5 - 2.5,
        longitude: baseLongitude + Math.random() * 10 - 5,
        severity: StormSeverity.WARNING,
        speed: 50 + Math.random() * 25,
        direction: Math.random() * 360,
        name: 'Cell Gamma',
      },
    ];
  }

  /**
   * Update storm cell positions based on their speed and direction
   */
  private updateStormPositions(): void {
    const timeStepHours = config.stormUpdateInterval / 3600000; // Convert ms to hours

    this.stormCells = this.stormCells.map(cell => {
      // Convert direction to radians
      const directionRad = (cell.direction * Math.PI) / 180;

      // Calculate movement (simplified - doesn't account for Earth's curvature)
      // Speed is in km/h, we need to convert to degrees
      const kmPerDegree = 111; // Approximate km per degree of latitude
      const distanceKm = cell.speed * timeStepHours;
      const distanceDegrees = distanceKm / kmPerDegree;

      // Calculate new position
      const newLatitude = cell.latitude + distanceDegrees * Math.cos(directionRad);
      const newLongitude =
        cell.longitude +
        (distanceDegrees * Math.sin(directionRad)) /
          Math.cos((cell.latitude * Math.PI) / 180);

      // Add some randomness to direction (storms don't move in straight lines)
      const newDirection = (cell.direction + (Math.random() * 20 - 10) + 360) % 360;

      // Occasionally change severity
      const severityChange = Math.random();
      let newSeverity = cell.severity;
      if (severityChange < 0.05) {
        newSeverity =
          cell.severity === StormSeverity.WATCH
            ? StormSeverity.WARNING
            : StormSeverity.WATCH;
      }

      return {
        ...cell,
        latitude: newLatitude,
        longitude: newLongitude,
        direction: newDirection,
        severity: newSeverity,
        speed: Math.max(20, Math.min(100, cell.speed + (Math.random() * 10 - 5))),
      };
    });
  }

  /**
   * Notify all subscribers of storm cell updates
   */
  private notifySubscribers(): void {
    const update: StormCellsUpdate = {
      timestamp: Date.now(),
      cells: [...this.stormCells],
    };

    this.subscribers.forEach(callback => {
      try {
        callback(update);
      } catch (error) {
        console.error('Error in storm update subscriber:', error);
      }
    });
  }

  /**
   * Start the storm simulation
   */
  public connect(): void {
    if (this.isRunning) {
      return;
    }

    this.isRunning = true;
    console.log('Storm simulator connected');

    // Emit initial state immediately
    this.notifySubscribers();

    // Start periodic updates
    this.intervalId = setInterval(() => {
      this.updateStormPositions();
      this.notifySubscribers();
    }, config.stormUpdateInterval);
  }

  /**
   * Stop the storm simulation
   */
  public disconnect(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log('Storm simulator disconnected');
  }

  /**
   * Subscribe to storm cell updates
   */
  public subscribe(callback: StormUpdateCallback): () => void {
    this.subscribers.add(callback);

    // Return unsubscribe function
    return () => {
      this.subscribers.delete(callback);
    };
  }

  /**
   * Get current storm cells (for initial state)
   */
  public getCurrentCells(): StormCell[] {
    return [...this.stormCells];
  }

  /**
   * Check if simulator is running
   */
  public isConnected(): boolean {
    return this.isRunning;
  }
}

// Export singleton instance
export const stormSimulator = new StormSimulatorService();

