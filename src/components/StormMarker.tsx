import React, {useEffect, useRef} from 'react';
import {Animated, StyleSheet, View, Text} from 'react-native';
import {Marker} from 'react-native-maps';
import {StormCell, SEVERITY_COLORS} from '../types';

interface StormMarkerProps {
  cell: StormCell;
  onPress?: (cell: StormCell) => void;
}

/**
 * Animated storm marker component for displaying storm cells on the map.
 * Uses smooth animation for position updates and color-codes by severity.
 */
export const StormMarker: React.FC<StormMarkerProps> = ({cell, onPress}) => {
  // Animated values for smooth transitions
  const latitudeAnim = useRef(new Animated.Value(cell.latitude)).current;
  const longitudeAnim = useRef(new Animated.Value(cell.longitude)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Current position state for marker
  const [position, setPosition] = React.useState({
    latitude: cell.latitude,
    longitude: cell.longitude,
  });

  // Animate to new position when coordinates change
  useEffect(() => {
    // Create parallel animation for smooth movement
    Animated.parallel([
      Animated.timing(latitudeAnim, {
        toValue: cell.latitude,
        duration: 1800, // Slightly less than update interval for smooth transition
        useNativeDriver: false,
      }),
      Animated.timing(longitudeAnim, {
        toValue: cell.longitude,
        duration: 1800,
        useNativeDriver: false,
      }),
    ]).start();

    // Update position for marker
    const latListener = latitudeAnim.addListener(({value}) => {
      setPosition(prev => ({...prev, latitude: value}));
    });
    const lonListener = longitudeAnim.addListener(({value}) => {
      setPosition(prev => ({...prev, longitude: value}));
    });

    return () => {
      latitudeAnim.removeListener(latListener);
      longitudeAnim.removeListener(lonListener);
    };
  }, [cell.latitude, cell.longitude, latitudeAnim, longitudeAnim]);

  // Pulse animation for visual effect
  useEffect(() => {
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    );
    pulseAnimation.start();

    return () => pulseAnimation.stop();
  }, [scaleAnim]);

  const markerColor = SEVERITY_COLORS[cell.severity];

  const handlePress = () => {
    onPress?.(cell);
  };

  return (
    <Marker
      coordinate={position}
      onPress={handlePress}
      tracksViewChanges={true}
      anchor={{x: 0.5, y: 0.5}}>
      <Animated.View style={[styles.markerContainer, {transform: [{scale: scaleAnim}]}]}>
        <View style={[styles.markerOuter, {borderColor: markerColor}]}>
          <View style={[styles.markerInner, {backgroundColor: markerColor}]} />
        </View>
        <View style={[styles.labelContainer, {backgroundColor: markerColor}]}>
          <Text style={styles.labelText}>{cell.name || cell.id}</Text>
          <Text style={styles.severityText}>{cell.severity}</Text>
        </View>
      </Animated.View>
    </Marker>
  );
};

const styles = StyleSheet.create({
  markerContainer: {
    alignItems: 'center',
  },
  markerOuter: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 3,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerInner: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  labelContainer: {
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  labelText: {
    color: '#000',
    fontSize: 11,
    fontWeight: 'bold',
  },
  severityText: {
    color: '#000',
    fontSize: 9,
    fontWeight: '600',
    opacity: 0.8,
  },
});

