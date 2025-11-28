import React, {forwardRef, useCallback, useMemo} from 'react';
import {View, Text, StyleSheet, ActivityIndicator} from 'react-native';
import BottomSheet, {BottomSheetView} from '@gorhom/bottom-sheet';
import {WeatherDisplayData} from '../types';

interface WeatherBottomSheetProps {
  weatherData: WeatherDisplayData | null;
  isLoading: boolean;
  error: string | null;
  onClose?: () => void;
}

/**
 * Bottom sheet component for displaying weather details.
 * Shows temperature, feels like, wind speed, and area name.
 */
export const WeatherBottomSheet = forwardRef<BottomSheet, WeatherBottomSheetProps>(
  ({weatherData, isLoading, error, onClose}, ref) => {
    const snapPoints = useMemo(() => ['35%', '50%'], []);

    const handleSheetChanges = useCallback(
      (index: number) => {
        if (index === -1) {
          onClose?.();
        }
      },
      [onClose],
    );

    const renderContent = () => {
      if (isLoading) {
        return (
          <View style={styles.centerContent}>
            <ActivityIndicator size="large" color="#4A90D9" />
            <Text style={styles.loadingText}>Fetching weather data...</Text>
          </View>
        );
      }

      if (error) {
        return (
          <View style={styles.centerContent}>
            <Text style={styles.errorIcon}>⚠️</Text>
            <Text style={styles.errorTitle}>Data Unavailable</Text>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        );
      }

      if (!weatherData) {
        return (
          <View style={styles.centerContent}>
            <Text style={styles.placeholderText}>
              Tap anywhere on the map to check weather
            </Text>
          </View>
        );
      }

      return (
        <View style={styles.weatherContent}>
          {/* Header with location */}
          <View style={styles.header}>
            <Text style={styles.locationName}>
              {weatherData.areaName}
              {weatherData.country ? `, ${weatherData.country}` : ''}
            </Text>
            <Text style={styles.description}>{weatherData.description}</Text>
          </View>

          {/* Main temperature */}
          <View style={styles.temperatureContainer}>
            <Text style={styles.temperature}>{weatherData.temperature}°C</Text>
            <Text style={styles.feelsLike}>
              Feels like {weatherData.feelsLike}°C
            </Text>
          </View>

          {/* Weather details grid */}
          <View style={styles.detailsGrid}>
            <WeatherDetailItem
              icon="💨"
              label="Wind Speed"
              value={`${weatherData.windSpeed} m/s`}
            />
            <WeatherDetailItem
              icon="💧"
              label="Humidity"
              value={`${weatherData.humidity}%`}
            />
          </View>
        </View>
      );
    };

    return (
      <BottomSheet
        ref={ref}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose
        onChange={handleSheetChanges}
        backgroundStyle={styles.bottomSheetBackground}
        handleIndicatorStyle={styles.handleIndicator}>
        <BottomSheetView style={styles.contentContainer}>
          {renderContent()}
        </BottomSheetView>
      </BottomSheet>
    );
  },
);

interface WeatherDetailItemProps {
  icon: string;
  label: string;
  value: string;
}

const WeatherDetailItem: React.FC<WeatherDetailItemProps> = ({
  icon,
  label,
  value,
}) => (
  <View style={styles.detailItem}>
    <Text style={styles.detailIcon}>{icon}</Text>
    <Text style={styles.detailLabel}>{label}</Text>
    <Text style={styles.detailValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  contentContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  bottomSheetBackground: {
    backgroundColor: '#1C1C1E',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  handleIndicator: {
    backgroundColor: '#555',
    width: 40,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    color: '#999',
    marginTop: 12,
    fontSize: 14,
  },
  errorIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  errorTitle: {
    color: '#FF6B6B',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  errorText: {
    color: '#999',
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  placeholderText: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
  },
  weatherContent: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: 16,
  },
  locationName: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: 'bold',
  },
  description: {
    color: '#AAA',
    fontSize: 14,
    textTransform: 'capitalize',
    marginTop: 4,
  },
  temperatureContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  temperature: {
    color: '#FFF',
    fontSize: 56,
    fontWeight: '200',
  },
  feelsLike: {
    color: '#888',
    fontSize: 14,
  },
  detailsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  detailItem: {
    alignItems: 'center',
  },
  detailIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  detailLabel: {
    color: '#888',
    fontSize: 12,
    marginBottom: 4,
  },
  detailValue: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

