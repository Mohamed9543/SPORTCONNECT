import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from './AuthContext';
import * as authService from '../services/authService';

vi.mock('../services/authService');

function TestConsumer() {
  const { user, login, logout } = useAuth();
  return (
    <div>
      <p>{user ? `Logged in as ${user.firstName}` : 'Logged out'}</p>
      <button onClick={() => login('a@b.com', 'password123')}>Login</button>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('updates the user after a successful login and stores tokens', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.login).mockResolvedValue({
      user: { _id: '1', firstName: 'Alice' } as any,
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    );

    expect(screen.getByText('Logged out')).toBeInTheDocument();
    await user.click(screen.getByText('Login'));

    await waitFor(() => expect(screen.getByText('Logged in as Alice')).toBeInTheDocument());
    expect(localStorage.getItem('sportconnect_access_token')).toBe('access-token');
    expect(localStorage.getItem('sportconnect_refresh_token')).toBe('refresh-token');
  });

  it('clears tokens and user state on logout', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.login).mockResolvedValue({
      user: { _id: '1', firstName: 'Alice' } as any,
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });
    vi.mocked(authService.logout).mockResolvedValue(undefined);

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    );

    await user.click(screen.getByText('Login'));
    await waitFor(() => expect(screen.getByText('Logged in as Alice')).toBeInTheDocument());

    await user.click(screen.getByText('Logout'));
    expect(screen.getByText('Logged out')).toBeInTheDocument();
    expect(localStorage.getItem('sportconnect_access_token')).toBeNull();
  });
});
