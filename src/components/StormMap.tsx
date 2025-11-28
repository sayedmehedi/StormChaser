import React, {useRef, useCallback} from 'react';
import {StyleSheet, View, Text} from 'react-native';
import MapView, {MapPressEvent, PROVIDER_DEFAULT, Region} from 'react-native-maps';
import BottomSheet from '@gorhom/bottom-sheet';
import {StormMarker} from './StormMarker';
import {WeatherBottomSheet} from './WeatherBottomSheet';
import {useStormCells, useWeather} from '../hooks';
import {StormCell, Coordinate} from '../types';

// Initial region focused on central US (typical storm alley)
const INITIAL_REGION: Region = {
  latitude: 35.0,
  longitude: -98.0,
  latitudeDelta: 10,
  longitudeDelta: 10,
};

/**
 * Main map component that displays storm cells and allows weather inspection.
 * Integrates real-time storm tracking with on-demand weather data fetching.
 */
export const StormMap: React.FC = () => {
  const mapRef = useRef<MapView>(null);
  const bottomSheetRef = useRef<BottomSheet>(null);

  // Custom hooks for data management
  const {stormCells, isConnected, error: stormError} = useStormCells();
  const {
    weatherData,
    isLoading: weatherLoading,
    error: weatherError,
    fetchWeather,
    clearWeather,
  } = useWeather();

  /**
   * Handle map press to fetch weather for the tapped location
   */
  const handleMapPress = useCallback(
    (event: MapPressEvent) => {
      const {latitude, longitude} = event.nativeEvent.coordinate;
      const coordinate: Coordinate = {latitude, longitude};

      fetchWeather(coordinate);
      bottomSheetRef.current?.snapToIndex(0);
    },
    [fetchWeather],
  );

  /**
   * Handle storm marker press
   */
  const handleStormPress = useCallback(
    (cell: StormCell) => {
      const coordinate: Coordinate = {
        latitude: cell.latitude,
        longitude: cell.longitude,
      };

      fetchWeather(coordinate);
      bottomSheetRef.current?.snapToIndex(0);

      // Animate to storm location
      mapRef.current?.animateToRegion(
        {
          latitude: cell.latitude,
          longitude: cell.longitude,
          latitudeDelta: 2,
          longitudeDelta: 2,
        },
        500,
      );
    },
    [fetchWeather],
  );

  /**
   * Handle bottom sheet close
   */
  const handleSheetClose = useCallback(() => {
    clearWeather();
  }, [clearWeather]);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        initialRegion={INITIAL_REGION}
        onPress={handleMapPress}
        showsUserLocation
        showsCompass
        showsScale
        mapType="standard">
        {/* Render storm cell markers */}
        {stormCells.map(cell => (
          <StormMarker key={cell.id} cell={cell} onPress={handleStormPress} />
        ))}
      </MapView>

      {/* Connection status indicator */}
      <View style={styles.statusContainer}>
        <View
          style={[
            styles.statusIndicator,
            {backgroundColor: isConnected ? '#4CAF50' : '#FF5722'},
          ]}
        />
        <Text style={styles.statusText}>
          {isConnected ? 'Live Tracking' : 'Disconnected'}
        </Text>
        {stormCells.length > 0 && (
          <Text style={styles.cellCount}>{stormCells.length} cells</Text>
        )}
      </View>

      {/* Storm error notification */}
      {stormError && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{stormError}</Text>
        </View>
      )}

      {/* Weather details bottom sheet */}
      <WeatherBottomSheet
        ref={bottomSheetRef}
        weatherData={weatherData}
        isLoading={weatherLoading}
        error={weatherError}
        onClose={handleSheetClose}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  statusContainer: {
    position: 'absolute',
    top: 60,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  statusText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  cellCount: {
    color: '#AAA',
    fontSize: 11,
    marginLeft: 8,
  },
  errorBanner: {
    position: 'absolute',
    top: 110,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(255, 87, 34, 0.9)',
    padding: 12,
    borderRadius: 8,
  },
  errorBannerText: {
    color: '#FFF',
    fontSize: 12,
    textAlign: 'center',
  },
});

