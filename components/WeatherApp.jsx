/**
 * ============================================================
 *  MINI PROJECT 2: Weather App
 *  Covers: Variables, Data Types, Operators, Functions,
 *          Loops (map), Conditionals, Switch Statements,
 *          Components, State, Props, Event Handling, Styling
 *
 *  NOTE: Uses mock/static weather data so no API key needed.
 *        In a real app, replace `getMockWeather()` with a
 *        fetch() call to OpenWeatherMap or similar API.
 * ============================================================
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';

// ─────────────────────────────────────────────
// CONCEPT: Objects as Data Types
// A mock database of city weather objects
// ─────────────────────────────────────────────
const WEATHER_DATABASE = {
  london: {
    city: 'London',
    country: 'GB',
    temp: 14,
    feelsLike: 11,
    humidity: 76,
    windSpeed: 22,
    condition: 'Cloudy',
    forecast: [
      { day: 'Mon', high: 14, low: 9, condition: 'Cloudy' },
      { day: 'Tue', high: 16, low: 10, condition: 'Rainy' },
      { day: 'Wed', high: 12, low: 7, condition: 'Stormy' },
      { day: 'Thu', high: 15, low: 9, condition: 'Cloudy' },
      { day: 'Fri', high: 18, low: 11, condition: 'Sunny' },
    ],
  },
  tokyo: {
    city: 'Tokyo',
    country: 'JP',
    temp: 22,
    feelsLike: 21,
    humidity: 55,
    windSpeed: 14,
    condition: 'Sunny',
    forecast: [
      { day: 'Mon', high: 22, low: 15, condition: 'Sunny' },
      { day: 'Tue', high: 24, low: 16, condition: 'Partly Cloudy' },
      { day: 'Wed', high: 20, low: 14, condition: 'Cloudy' },
      { day: 'Thu', high: 19, low: 13, condition: 'Rainy' },
      { day: 'Fri', high: 23, low: 15, condition: 'Sunny' },
    ],
  },
  'new york': {
    city: 'New York',
    country: 'US',
    temp: 18,
    feelsLike: 16,
    humidity: 60,
    windSpeed: 18,
    condition: 'Partly Cloudy',
    forecast: [
      { day: 'Mon', high: 18, low: 11, condition: 'Partly Cloudy' },
      { day: 'Tue', high: 20, low: 13, condition: 'Sunny' },
      { day: 'Wed', high: 22, low: 14, condition: 'Sunny' },
      { day: 'Thu', high: 17, low: 10, condition: 'Rainy' },
      { day: 'Fri', high: 15, low: 9, condition: 'Cloudy' },
    ],
  },
  dubai: {
    city: 'Dubai',
    country: 'AE',
    temp: 38,
    feelsLike: 42,
    humidity: 45,
    windSpeed: 10,
    condition: 'Sunny',
    forecast: [
      { day: 'Mon', high: 38, low: 28, condition: 'Sunny' },
      { day: 'Tue', high: 39, low: 29, condition: 'Sunny' },
      { day: 'Wed', high: 40, low: 30, condition: 'Sunny' },
      { day: 'Thu', high: 37, low: 27, condition: 'Partly Cloudy' },
      { day: 'Fri', high: 38, low: 28, condition: 'Sunny' },
    ],
  },
  mumbai: {
    city: 'Mumbai',
    country: 'IN',
    temp: 29,
    feelsLike: 33,
    humidity: 88,
    windSpeed: 25,
    condition: 'Rainy',
    forecast: [
      { day: 'Mon', high: 29, low: 25, condition: 'Rainy' },
      { day: 'Tue', high: 28, low: 24, condition: 'Stormy' },
      { day: 'Wed', high: 27, low: 24, condition: 'Rainy' },
      { day: 'Thu', high: 29, low: 25, condition: 'Cloudy' },
      { day: 'Fri', high: 30, low: 25, condition: 'Partly Cloudy' },
    ],
  },
};

// ─────────────────────────────────────────────
// CONCEPT: Functions — Pure utility functions
// ─────────────────────────────────────────────

// Function: Returns weather emoji icon using switch statement
const getWeatherIcon = (condition) => {
  // CONCEPT: Switch Statement
  switch (condition.toLowerCase()) {
    case 'sunny':
      return '☀️';
    case 'partly cloudy':
      return '⛅';
    case 'cloudy':
      return '☁️';
    case 'rainy':
      return '🌧️';
    case 'stormy':
      return '⛈️';
    case 'snowy':
      return '❄️';
    default:
      return '🌤️';
  }
};

// Function: Returns background color theme based on condition
const getThemeColor = (condition) => {
  if (!condition) return ['#4facfe', '#00f2fe'];
  // CONCEPT: Conditional (if-else if chain) + Operators
  const c = condition.toLowerCase();
  if (c === 'sunny')                      return ['#F7971E', '#FFD200'];
  else if (c === 'partly cloudy')         return ['#4facfe', '#00f2fe'];
  else if (c === 'cloudy')                return ['#bdc3c7', '#2c3e50'];
  else if (c === 'rainy' || c === 'stormy') return ['#373b44', '#4286f4'];
  else                                    return ['#4facfe', '#00f2fe'];
};

// Function: Simulates an async API call using our local DB
const getMockWeather = (city) => {
  const key = city.trim().toLowerCase();
  return WEATHER_DATABASE[key] || null;
};

// ─────────────────────────────────────────────
// CONCEPT: Child Component receiving Props
// Displays a single statistic card
// ─────────────────────────────────────────────
const StatCard = ({ icon, label, value }) => (
  <View style={styles.statCard}>
    <Text style={styles.statIcon}>{icon}</Text>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

// ─────────────────────────────────────────────
// CONCEPT: Child Component receiving Props
// Displays a single day in the 5-day forecast
// ─────────────────────────────────────────────
const ForecastCard = ({ day }) => (
  <View style={styles.forecastCard}>
    <Text style={styles.forecastDay}>{day.day}</Text>
    <Text style={styles.forecastIcon}>{getWeatherIcon(day.condition)}</Text>
    <Text style={styles.forecastHigh}>{day.high}°</Text>
    <Text style={styles.forecastLow}>{day.low}°</Text>
  </View>
);

// ─────────────────────────────────────────────
// CONCEPT: Main Component with State Management
// ─────────────────────────────────────────────
const WeatherApp = () => {

  // CONCEPT: Multiple State variables — different data types
  const [searchText, setSearchText] = useState('');          // string
  const [weather, setWeather] = useState(null);              // null | object
  const [loading, setLoading] = useState(false);             // boolean
  const [error, setError] = useState('');                    // string
  const [isCelsius, setIsCelsius] = useState(true);          // boolean

  // CONCEPT: Array of strings for quick-access buttons
  const popularCities = ['London', 'Tokyo', 'New York', 'Dubai', 'Mumbai'];

  // ─────────────────────────────────────────
  // CONCEPT: Functions + Async simulation
  // ─────────────────────────────────────────

  const searchWeather = (cityName) => {
    const query = cityName || searchText;

    // CONCEPT: Conditional guard
    if (!query.trim()) {
      setError('Please enter a city name.');
      return;
    }

    // Simulate loading state
    setLoading(true);
    setError('');
    setWeather(null);

    // CONCEPT: setTimeout simulates async API call delay
    setTimeout(() => {
      const data = getMockWeather(query);

      // CONCEPT: Conditional branch
      if (data) {
        setWeather(data);
        setError('');
      } else {
        setError(`No data found for "${query}". Try: London, Tokyo, New York, Dubai, Mumbai.`);
      }
      setLoading(false);
    }, 800);
  };

  // CONCEPT: Function for unit conversion using ternary operator
  const convertTemp = (celsius) => {
    // Ternary Operator: condition ? valueIfTrue : valueIfFalse
    return isCelsius ? `${celsius}°C` : `${Math.round(celsius * 9 / 5 + 32)}°F`;
  };

  // Get theme colors from current weather
  const themeColors = getThemeColor(weather?.condition);

  // ─────────────────────────────────────────
  // CONCEPT: JSX — Component Rendering
  // ─────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* HEADER */}
        <View style={[styles.header, { backgroundColor: themeColors[0] }]}>
          <Text style={styles.headerTitle}>🌍 Weather App</Text>
          <Text style={styles.headerSub}>Check real-time weather anywhere</Text>
        </View>

        {/* SEARCH BAR */}
        <View style={styles.searchSection}>
          <View style={styles.searchRow}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search city... (e.g. London)"
              placeholderTextColor="#aaa"
              value={searchText}
              onChangeText={setSearchText}
              onSubmitEditing={() => searchWeather()}
              returnKeyType="search"
            />
            <TouchableOpacity
              style={styles.searchBtn}
              onPress={() => searchWeather()}
            >
              <Text style={styles.searchBtnText}>🔍</Text>
            </TouchableOpacity>
          </View>

          {/* CONCEPT: Array.map() loop to render quick-search city buttons */}
          <View style={styles.cityChips}>
            {popularCities.map((city) => (
              <TouchableOpacity
                key={city}
                style={styles.cityChip}
                onPress={() => {
                  setSearchText(city);
                  searchWeather(city);
                }}
              >
                <Text style={styles.cityChipText}>{city}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* LOADING INDICATOR */}
        {/* CONCEPT: Conditional Rendering with && */}
        {loading && (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#4C6EF5" />
            <Text style={styles.loadingText}>Fetching weather...</Text>
          </View>
        )}

        {/* ERROR MESSAGE */}
        {error !== '' && !loading && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        )}

        {/* WEATHER RESULT */}
        {/* CONCEPT: Conditional Rendering — only shows if weather data exists */}
        {weather && !loading && (
          <View>

            {/* MAIN WEATHER CARD */}
            <View style={[styles.weatherCard, { backgroundColor: themeColors[0] }]}>
              <View style={styles.weatherCardTop}>
                <View>
                  <Text style={styles.cityName}>{weather.city}</Text>
                  <Text style={styles.countryName}>{weather.country} · {weather.condition}</Text>
                </View>
                {/* Unit toggle button */}
                <TouchableOpacity
                  style={styles.unitToggle}
                  onPress={() => setIsCelsius(!isCelsius)}
                >
                  <Text style={styles.unitToggleText}>
                    {isCelsius ? '°C' : '°F'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.mainTempRow}>
                <Text style={styles.weatherIcon}>{getWeatherIcon(weather.condition)}</Text>
                <Text style={styles.mainTemp}>{convertTemp(weather.temp)}</Text>
              </View>
              <Text style={styles.feelsLike}>Feels like {convertTemp(weather.feelsLike)}</Text>
            </View>

            {/* STATS GRID */}
            {/* CONCEPT: Passing data as props to child components */}
            <View style={styles.statsGrid}>
              <StatCard icon="💧" label="Humidity" value={`${weather.humidity}%`} />
              <StatCard icon="💨" label="Wind" value={`${weather.windSpeed} km/h`} />
              <StatCard icon="🌡️" label="Condition" value={weather.condition} />
            </View>

            {/* 5-DAY FORECAST */}
            <View style={styles.forecastSection}>
              <Text style={styles.forecastTitle}>5-Day Forecast</Text>
              <View style={styles.forecastRow}>
                {/* CONCEPT: Array.map() loop — renders each forecast day */}
                {weather.forecast.map((day) => (
                  // CONCEPT: Passing props to ForecastCard child component
                  <ForecastCard key={day.day} day={day} />
                ))}
              </View>
            </View>
          </View>
        )}

        {/* WELCOME / EMPTY STATE */}
        {!weather && !loading && error === '' && (
          <View style={styles.welcomeBox}>
            <Text style={styles.welcomeIcon}>🌤️</Text>
            <Text style={styles.welcomeTitle}>Welcome to Weather App</Text>
            <Text style={styles.welcomeText}>
              Search for a city above or tap a quick-access button to check the weather.
            </Text>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
};

// ─────────────────────────────────────────────
// CONCEPT: Styling in React Native
// All dimensions are in density-independent pixels (dp)
// No units like px, em, rem — just plain numbers
// ─────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F4FF',
  },

  // ── Header ──────────────────────────────
  header: {
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  headerSub: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },

  // ── Search ──────────────────────────────
  searchSection: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  searchBtn: {
    backgroundColor: '#4C6EF5',
    width: 48,
    height: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBtnText: {
    fontSize: 20,
  },
  cityChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  cityChip: {
    backgroundColor: '#E8EAF6',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  cityChipText: {
    fontSize: 13,
    color: '#4C6EF5',
    fontWeight: '600',
  },

  // ── Loading / Error ──────────────────────
  centerBox: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    color: '#666',
    fontSize: 15,
  },
  errorBox: {
    backgroundColor: '#FFF0F0',
    borderRadius: 12,
    marginHorizontal: 16,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#FF4D4D',
  },
  errorText: {
    color: '#CC0000',
    fontSize: 14,
    lineHeight: 20,
  },

  // ── Main Weather Card ────────────────────
  weatherCard: {
    marginHorizontal: 16,
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  weatherCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  cityName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  countryName: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  unitToggle: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  unitToggleText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  mainTempRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  weatherIcon: {
    fontSize: 64,
  },
  mainTemp: {
    fontSize: 72,
    fontWeight: '200',
    color: '#fff',
  },
  feelsLike: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 8,
  },

  // ── Stats Grid ───────────────────────────
  statsGrid: {
    flexDirection: 'row',
    marginHorizontal: 16,
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },

  // ── Forecast ─────────────────────────────
  forecastSection: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  forecastTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 14,
  },
  forecastRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  forecastCard: {
    alignItems: 'center',
    flex: 1,
  },
  forecastDay: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    marginBottom: 6,
  },
  forecastIcon: {
    fontSize: 24,
    marginBottom: 6,
  },
  forecastHigh: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
  },
  forecastLow: {
    fontSize: 12,
    color: '#aaa',
  },

  // ── Welcome State ────────────────────────
  welcomeBox: {
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 50,
  },
  welcomeIcon: {
    fontSize: 70,
    marginBottom: 16,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#444',
    marginBottom: 10,
    textAlign: 'center',
  },
  welcomeText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default WeatherApp;
