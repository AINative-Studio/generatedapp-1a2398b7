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

  test('renders dashboard container with correct testid', () => {
    render(<Dashboard />);
    
    const container = screen.getByTestId('dashboard-container');
    expect(container).toBeInTheDocument();
  });

  test('displays loading state while fetching data', () => {
    global.fetch.mockImplementation(() => 
      new Promise(() => {})
    );
    
    render(<Dashboard />);
    
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  test('renders dashboard content after successful data fetch', async () => {
    const mockTasks = [
      { id: 1, title: 'Task 1', status: 'completed' },
      { id: 2, title: 'Task 2', status: 'pending' }
    ];
    
    const mockAnalytics = {
      totalTasks: 10,
      completedTasks: 7,
      pendingTasks: 3
    };
    
    global.fetch.mockResolvedValueOnce({
      json: () => Promise.resolve(mockTasks),
      ok: true
    });
    
    global.fetch.mockResolvedValueOnce({
      json: () => Promise.resolve(mockAnalytics),
      ok: true
    });
    
    render(<Dashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Task 1')).toBeInTheDocument();
      expect(screen.getByText('Task 2')).toBeInTheDocument();
      expect(screen.getByText('Total Tasks: 10')).toBeInTheDocument();
      expect(screen.getByText('Completed: 7')).toBeInTheDocument();
      expect(screen.getByText('Pending: 3')).toBeInTheDocument();
    });
  });

  test('handles API error gracefully', async () => {
    global.fetch.mockRejectedValueOnce(new Error('Network error'));
    
    render(<Dashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Error loading dashboard data')).toBeInTheDocument();
    });
  });

  test('handles user interaction for task creation', async () => {
    const user = userEvent.setup();
    const mockTasks = [{ id: 1, title: 'Existing Task', status: 'pending' }];
    
    global.fetch.mockResolvedValueOnce({
      json: () => Promise.resolve(mockTasks),
      ok: true
    });
    
    global.fetch.mockResolvedValueOnce({
      json: () => Promise.resolve({ id: 2, title: 'New Task', status: 'pending' }),
      ok: true
    });
    
    render(<Dashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Existing Task')).toBeInTheDocument();
    });
    
    const newTaskInput = screen.getByPlaceholderText('Enter new task');
    const submitButton = screen.getByRole('button', { name: 'Add Task' });
    
    await user.type(newTaskInput, 'New Task');
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('New Task')).toBeInTheDocument();
    });
  });

  test('has proper accessibility attributes', () => {
    render(<Dashboard />);
    
    const container = screen.getByTestId('dashboard-container');
    expect(container).toHaveAttribute('role', 'main');
    expect(container).toHaveAttribute('aria-label', 'Dashboard');
  });
});