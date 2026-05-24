import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Dashboard from '../components/Dashboard';

// Mock fetch globally
global.fetch = jest.fn();

describe('Dashboard Component', () => {
  beforeEach(() => {
    global.fetch.mockClear();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('renders dashboard container with correct test id', () => {
    render(<Dashboard />);
    
    const dashboardContainer = screen.getByTestId('dashboard-container');
    expect(dashboardContainer).toBeInTheDocument();
  });

  test('displays loading state initially', () => {
    render(<Dashboard />);
    
    const loadingElement = screen.getByText(/loading/i);
    expect(loadingElement).toBeInTheDocument();
  });

  test('fetches and displays dashboard data successfully', async () => {
    const mockData = {
      tasks: [
        { id: 1, title: 'Task 1', status: 'completed' },
        { id: 2, title: 'Task 2', status: 'pending' }
      ],
      analytics: {
        totalTasks: 2,
        completedTasks: 1
      }
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockData
    });

    render(<Dashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Task 1')).toBeInTheDocument();
      expect(screen.getByText('Task 2')).toBeInTheDocument();
      expect(screen.getByText('Total Tasks: 2')).toBeInTheDocument();
    });
  });

  test('handles API error gracefully', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error'
    });

    render(<Dashboard />);
    
    await waitFor(() => {
      expect(screen.getByText(/error loading dashboard data/i)).toBeInTheDocument();
    });
  });

  test('handles user interaction to refresh dashboard', async () => {
    const user = userEvent.setup();
    const mockData = {
      tasks: [{ id: 1, title: 'Test Task', status: 'pending' }],
      analytics: { totalTasks: 1, completedTasks: 0 }
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockData
    });

    render(<Dashboard />);
    
    // Wait for initial load
    await waitFor(() => {
      expect(screen.getByText('Test Task')).toBeInTheDocument();
    });

    // Reset mock for refresh call
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        tasks: [{ id: 2, title: 'Refreshed Task', status: 'completed' }],
        analytics: { totalTasks: 1, completedTasks: 1 }
      })
    });

    // Simulate refresh action
    const refreshButton = screen.getByRole('button', { name: /refresh/i });
    await user.click(refreshButton);
    
    await waitFor(() => {
      expect(screen.getByText('Refreshed Task')).toBeInTheDocument();
      expect(screen.getByText('Completed Tasks: 1')).toBeInTheDocument();
    });
  });

  test('has proper accessibility attributes', () => {
    render(<Dashboard />);
    
    const dashboardContainer = screen.getByTestId('dashboard-container');
    expect(dashboardContainer).toHaveAttribute('role', 'main');
    expect(dashboardContainer).toHaveAttribute('aria-label', 'Dashboard');
  });
});