/**
 * Storm Chaser Dashboard
 * A React Native application for field meteorologists.
 *
 * @format
 */

import React, { useEffect } from 'react';
import { StatusBar, StyleSheet, View, Text, LogBox } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StormMap } from './src/components';
import { validateConfig } from './src/config';

// Ignore specific warnings in development
LogBox.ignoreLogs([
  'Require cycle:', // Common in navigation/complex apps
]);

function App(): React.JSX.Element {
  const [isConfigValid, setIsConfigValid] = React.useState<boolean | null>(null);

  useEffect(() => {
    // Validate configuration on app start
    const valid = validateConfig();
    setIsConfigValid(valid);
  }, []);

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
        {isConfigValid === false ? (
          <ConfigWarning />
        ) : (
          <StormMap />
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/**
 * Configuration warning component shown when API key is missing
 */
function ConfigWarning(): React.JSX.Element {
  return (
    <View style={styles.warningContainer}>
      <Text style={styles.warningIcon}>⚠️</Text>
      <Text style={styles.warningTitle}>Configuration Required</Text>
      <Text style={styles.warningText}>
        Please add your OpenWeatherMap API key to the .env file:
      </Text>
      <View style={styles.codeBlock}>
        <Text style={styles.codeText}>OPENWEATHERMAP_API_KEY=your_api_key</Text>
      </View>
      <Text style={styles.warningHint}>
        Sign up at openweathermap.org to get a free API key
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  warningContainer: {
    flex: 1,
    backgroundColor: '#1C1C1E',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  warningIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  warningTitle: {
    color: '#FFD700',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  warningText: {
    color: '#AAA',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  codeBlock: {
    backgroundColor: '#2C2C2E',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  codeText: {
    color: '#4CAF50',
    fontFamily: 'monospace',
    fontSize: 12,
  },
  warningHint: {
    color: '#666',
    fontSize: 12,
    textAlign: 'center',
  },
});

export default App;
