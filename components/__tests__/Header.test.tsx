import React from 'react';
import { render, screen } from '@testing-library/react';
import Header from '../Header';
import { useUser } from '../../lib/userContext';

jest.mock('next/navigation', () => ({
  usePathname: () => '/',
}));

jest.mock('../../lib/userContext', () => ({
  useUser: jest.fn(),
}));

describe('Header Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders brand name and navigation links', () => {
    (useUser as jest.Mock).mockReturnValue({
      user: null,
      logout: jest.fn(),
      incomingRequests: [],
    });

    render(<Header />);

    // Verify brand name
    expect(screen.getByText('WanderFlow')).toBeInTheDocument();
    expect(screen.getByText('Explorer Network')).toBeInTheDocument();

    // Verify navigation links
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Who We Are')).toBeInTheDocument();
    expect(screen.getByText('Explore')).toBeInTheDocument();
  });

  test('renders Sign In and Join Free links when user is logged out', () => {
    (useUser as jest.Mock).mockReturnValue({
      user: null,
      logout: jest.fn(),
      incomingRequests: [],
    });

    render(<Header />);

    expect(screen.getByText('Sign In')).toBeInTheDocument();
    expect(screen.getByText('Join Free')).toBeInTheDocument();
  });

  test('renders username and notifications when user is logged in', () => {
    (useUser as jest.Mock).mockReturnValue({
      user: { username: 'traveler123', avatarUrl: '🧭' },
      logout: jest.fn(),
      incomingRequests: [{ id: '1' }],
    });

    render(<Header />);

    expect(screen.getByText('@traveler123')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument(); // Notification count
    expect(screen.getByText('Sign Out')).toBeInTheDocument();
  });
});
