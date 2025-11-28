import {useEffect, useState, useCallback} from 'react';
import {StormCell, StormCellsUpdate} from '../types';
import {stormSimulator} from '../services';

interface UseStormCellsResult {
  stormCells: StormCell[];
  isConnected: boolean;
  error: string | null;
  reconnect: () => void;
}

/**
 * Custom hook for subscribing to real-time storm cell updates
 *
 * This hook connects to the storm simulator on mount and
 * automatically cleans up on unmount.
 */
export function useStormCells(): UseStormCellsResult {
  const [stormCells, setStormCells] = useState<StormCell[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStormUpdate = useCallback((update: StormCellsUpdate) => {
    setStormCells(update.cells);
    setError(null);
  }, []);

  const connect = useCallback(() => {
    try {
      stormSimulator.connect();
      setIsConnected(true);
      setError(null);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to connect to storm tracker';
      setError(errorMessage);
      setIsConnected(false);
    }
  }, []);

  const reconnect = useCallback(() => {
    stormSimulator.disconnect();
    connect();
  }, [connect]);

  useEffect(() => {
    // Subscribe to storm updates
    const unsubscribe = stormSimulator.subscribe(handleStormUpdate);

    // Connect to the simulator
    connect();

    // Cleanup on unmount
    return () => {
      unsubscribe();
      stormSimulator.disconnect();
    };
  }, [handleStormUpdate, connect]);

  return {
    stormCells,
    isConnected,
    error,
    reconnect,
  };
}

