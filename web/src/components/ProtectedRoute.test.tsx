import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { useAuth } from '../contexts/AuthContext';

vi.mock('../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}));

function renderWithAuth(user: unknown, loading = false, roles?: Array<'USER' | 'ORGANIZER' | 'ADMIN'>) {
  (useAuth as unknown as ReturnType<typeof vi.fn>).mockReturnValue({ user, loading });
  return render(
    <MemoryRouter initialEntries={['/protected']}>
      <Routes>
        <Route path="/login" element={<div>Login page</div>} />
        <Route path="/app/discover" element={<div>Discover page</div>} />
        <Route
          path="/protected"
          element={
            <ProtectedRoute roles={roles}>
              <div>Secret content</div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProtectedRoute', () => {
  it('redirects to /login when there is no user', () => {
    renderWithAuth(null);
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('renders children when a user is present', () => {
    renderWithAuth({ _id: '1', role: 'USER' });
    expect(screen.getByText('Secret content')).toBeInTheDocument();
  });

  it('shows a loading state while auth is resolving', () => {
    renderWithAuth(null, true);
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('redirects away when the role requirement is not met', () => {
    renderWithAuth({ _id: '1', role: 'USER' }, false, ['ORGANIZER', 'ADMIN']);
    expect(screen.getByText('Discover page')).toBeInTheDocument();
  });

  it('renders children when the role requirement is met', () => {
    renderWithAuth({ _id: '1', role: 'ORGANIZER' }, false, ['ORGANIZER', 'ADMIN']);
    expect(screen.getByText('Secret content')).toBeInTheDocument();
  });
});
