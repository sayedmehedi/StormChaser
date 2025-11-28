# 🌪️ Storm Chaser Dashboard

A React Native application for field meteorologists to track severe weather cells in real-time and inspect location-specific weather data.

## Features

- **Live Storm Tracking**: Real-time visualization of moving storm cells via simulated WebSocket
- **Color-Coded Severity**: Yellow markers for Watch alerts, Red markers for Warning alerts
- **Smooth Animations**: Storm markers animate smoothly as they move across the map
- **Weather Inspection**: Tap anywhere on the map to fetch detailed weather data
- **Bottom Sheet Display**: View temperature, "feels like", wind speed, and location name
- **Rate Limiting**: Built-in debouncing to prevent API spam (1 call/second)
- **Error Handling**: Graceful "Data Unavailable" UI for API failures
- **Type Safety**: Strict TypeScript interfaces with Zod validation

## Architecture

\`\`\`
src/
├── components/       # React components (StormMap, StormMarker, WeatherBottomSheet)
├── hooks/           # Custom hooks (useStormCells, useWeather)
├── services/        # API and WebSocket services
├── types/           # TypeScript interfaces and Zod schemas
├── utils/           # Utility functions (debounce, throttle)
└── config/          # Environment configuration
\`\`\`

## Prerequisites

- Node.js >= 20
- React Native development environment ([Setup Guide](https://reactnative.dev/docs/set-up-your-environment))
- iOS: Xcode and CocoaPods
- Android: Android Studio and Android SDK
- OpenWeatherMap API key (free tier)

## Getting Started

### 1. Install Dependencies

\`\`\`sh
npm install
\`\`\`

### 2. Configure Environment Variables

Copy the example environment file and add your OpenWeatherMap API key:

\`\`\`sh
cp .env.example .env
\`\`\`

Edit \`.env\` and add your API keys:

\`\`\`
OPENWEATHERMAP_API_KEY=your_api_key_here
GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
\`\`\`

> 📝 **Get API keys**:
> - **OpenWeatherMap**: Sign up at [OpenWeatherMap](https://openweathermap.org/api) (takes 2 minutes)
> - **Google Maps** (Android only): Get from [Google Cloud Console](https://console.cloud.google.com/google/maps-apis) - enable "Maps SDK for Android"

### 3. iOS Setup

Install CocoaPods dependencies:

\`\`\`sh
cd ios
bundle install
bundle exec pod install
cd ..
\`\`\`

### 4. Start Metro Bundler

\`\`\`sh
npm start
\`\`\`

### 5. Run the App

**iOS:**
\`\`\`sh
npm run ios
\`\`\`

**Android:**
\`\`\`sh
npm run android
\`\`\`

## Usage

1. **View Storm Cells**: The map displays 3 simulated storm cells that move every 2 seconds
2. **Track Severity**: Yellow markers = Watch, Red markers = Warning
3. **Inspect Weather**: Tap anywhere on the map to see weather details in the bottom sheet
4. **View Storm Weather**: Tap on a storm marker to zoom in and see weather at that location

## Technical Details

### Data Sources

| Source | Type | Purpose |
|--------|------|---------|
| OpenWeatherMap API | REST | Static weather data (temp, humidity, wind) |
| Storm Simulator | WebSocket (simulated) | Real-time storm cell positions |

### Key Libraries

- \`react-native-maps\` - Map rendering
- \`@gorhom/bottom-sheet\` - Weather details bottom sheet
- \`react-native-reanimated\` - Smooth animations
- \`axios\` - HTTP client for weather API
- \`zod\` - Runtime type validation
- \`react-native-config\` - Environment variable management

### Clean Code Principles

- **DRY**: Shared types, utilities, and hooks
- **KISS**: Simple, focused components
- **SOLID**: Single responsibility per module
- **Type Safety**: No \`any\` types, Zod validation

## Troubleshooting

### API Key Issues
If you see "Configuration Required" screen, ensure your \`.env\` file has a valid API key.

### iOS Build Issues
\`\`\`sh
cd ios && pod install --repo-update && cd ..
\`\`\`

### Android Build Issues
\`\`\`sh
cd android && ./gradlew clean && cd ..
\`\`\`

### Metro Cache Issues
\`\`\`sh
npm start -- --reset-cache
\`\`\`

## License

MIT
