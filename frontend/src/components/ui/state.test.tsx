import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ErrorState } from './state';
import { I18nProvider } from '@/i18n/provider';

describe('ErrorState', () => {
  it('shows status, code and hint for 409', () => {
    render(<I18nProvider><ErrorState error={{ status: 409, code: 'CONFLICT', message: 'Conflict' }} /></I18nProvider>);
    expect(screen.getByText(/CONFLICT/)).toBeInTheDocument();
    expect(screen.getByText(/409/)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});
