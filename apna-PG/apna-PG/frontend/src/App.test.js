import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import App from './App';

// Mock the AuthProvider since it's used in App
jest.mock('./context/AuthContext', () => ({
  AuthProvider: ({ children }) => <div data-testid="auth-provider">{children}</div>,
  useAuth: () => ({
    user: null,
    loading: false,
    login: jest.fn(),
    register: jest.fn(),
    logout: jest.fn(),
  }),
}));

// Mock Google Maps components
jest.mock('@react-google-maps/api', () => ({
  GoogleMap: () => <div data-testid="google-map">Google Map</div>,
  useJSApiLoader: () => ({ isLoaded: true }),
  Marker: () => <div data-testid="marker">Marker</div>,
  InfoWindow: () => <div data-testid="info-window">Info Window</div>,
  Autocomplete: ({ children }) => <div data-testid="autocomplete">{children}</div>,
}));

// Mock geolocation
const mockGeolocation = {
  getCurrentPosition: jest.fn(),
  watchPosition: jest.fn(),
};

global.navigator.geolocation = mockGeolocation;

describe('App Component', () => {
  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
  });

  test('renders without crashing', () => {
    render(<App />);
    expect(screen.getByTestId('auth-provider')).toBeInTheDocument();
  });

  test('renders header component', () => {
    render(<App />);
    // This will depend on your Header component having appropriate test IDs
    // You might need to add data-testid attributes to your Header component
    const headerElement = screen.getByRole('banner') || screen.getByText(/apna pg/i);
    expect(headerElement).toBeInTheDocument();
  });

  test('renders main content area', () => {
    render(<App />);
    const mainElement = document.querySelector('.main-content');
    expect(mainElement).toBeInTheDocument();
  });
});

// Additional test utilities
export const renderWithRouter = (ui, { initialEntries = ['/'] } = {}) => {
  return render(
    <BrowserRouter>
      {ui}
    </BrowserRouter>
  );
};