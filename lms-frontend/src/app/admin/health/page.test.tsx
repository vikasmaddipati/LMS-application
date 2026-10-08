import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SystemHealthPage from './page';
import api from '@/lib/api';

// Mock the API client
jest.mock('@/lib/api', () => ({
  get: jest.fn(),
}));

describe('SystemHealthPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state initially and then shows health data', async () => {
    (api.get as jest.Mock).mockResolvedValueOnce({
      data: {
        status: 'healthy',
        cpuUsage: 25,
        memoryUsage: 55,
        dbLatency: 10,
        apiLatency: 20,
        uptimeSeconds: 3600,
      }
    });

    render(<SystemHealthPage />);

    // Wait for the data to be loaded
    await waitFor(() => {
      expect(screen.getByText('healthy')).toBeInTheDocument();
    });

    expect(screen.getByText('25%')).toBeInTheDocument(); // CPU
    expect(screen.getByText('55%')).toBeInTheDocument(); // Memory
    expect(screen.getByText('20 ms')).toBeInTheDocument(); // API Latency
    expect(screen.getByText('DB Latency: 10 ms')).toBeInTheDocument(); // DB Latency
  });

  it('switches tabs and fetches security logs', async () => {
    (api.get as jest.Mock).mockResolvedValueOnce({ data: {} }); // Initial health mock
    
    render(<SystemHealthPage />);
    
    // Switch to Security tab
    (api.get as jest.Mock).mockResolvedValueOnce({
      data: {
        data: [
          { id: '1', action: 'LOGIN', ipAddress: '192.168.1.1', userId: 'user-1', createdAt: new Date().toISOString() }
        ]
      }
    });

    fireEvent.click(screen.getByText('Security Logs'));

    await waitFor(() => {
      expect(screen.getByText('192.168.1.1')).toBeInTheDocument();
      expect(screen.getByText('user-1')).toBeInTheDocument();
    });
  });

  it('handles API failure gracefully', async () => {
    (api.get as jest.Mock).mockRejectedValueOnce(new Error('API Failed'));
    
    render(<SystemHealthPage />);
    
    await waitFor(() => {
      // It should recover from loading state even if API fails
      expect(screen.queryByText(/Loading health data.../i)).not.toBeInTheDocument();
    });
  });
});
