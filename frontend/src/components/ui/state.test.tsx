import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ErrorState } from './state';

describe('ErrorState', () => {
  it('shows status, code and hint for 409', () => {
    render(<ErrorState error={{ status: 409, code: 'CONFLICT', message: 'Conflict' }} />);
    expect(screen.getByText(/CONFLICT/)).toBeInTheDocument();
    expect(screen.getByText(/409/)).toBeInTheDocument();
    expect(screen.getByText(/Conflicto de estado/)).toBeInTheDocument();
  });
});
