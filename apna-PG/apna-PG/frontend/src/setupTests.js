// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}

  disconnect() {}

  observe() {}

  unobserve() {}
};

// Mock Google Maps API
window.google = {
  maps: {
    LatLng: function(lat, lng) {
      return { lat, lng };
    },
    Map: function() {
      return {};
    },
    Marker: function() {
      return {};
    },
    InfoWindow: function() {
      return {};
    },
    places: {
      PlacesService: function() {
        return {
          nearbySearch: jest.fn(),
        };
      },
      PlacesServiceStatus: {
        OK: 'OK',
      },
    },
    Size: function(width, height) {
      return { width, height };
    },
  },
};

// Mock geolocation
global.navigator.geolocation = {
  getCurrentPosition: jest.fn((success) =>
    success({
      coords: {
        latitude: 28.6139,
        longitude: 77.2090,
      },
    })
  ),
  watchPosition: jest.fn(),
  clearWatch: jest.fn(),
};

// Suppress console warnings during tests
const originalWarn = console.warn;
beforeAll(() => {
  console.warn = (message) => {
    if (message.includes('componentWillReceiveProps has been renamed')) {
      return;
    }
    originalWarn(message);
  };
});

afterAll(() => {
  console.warn = originalWarn;
});