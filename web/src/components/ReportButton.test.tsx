import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReportButton } from './ReportButton';
import { reportsService } from '../services/resourceService';

vi.mock('../services/resourceService', async () => {
  const actual = await vi.importActual<typeof import('../services/resourceService')>('../services/resourceService');
  return { ...actual, reportsService: { create: vi.fn() } };
});

describe('ReportButton', () => {
  it('opens the modal, submits a report, and shows a confirmation', async () => {
    const user = userEvent.setup();
    vi.mocked(reportsService.create).mockResolvedValue({ _id: 'r1' } as any);

    render(<ReportButton targetType="Activity" targetId="activity-1" />);

    await user.click(screen.getByRole('button', { name: /report/i }));
    expect(screen.getByText('Report this activity')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /submit/i }));

    expect(reportsService.create).toHaveBeenCalledWith(
      expect.objectContaining({ targetType: 'Activity', targetId: 'activity-1' }),
    );
    expect(await screen.findByText(/we've received your report/i)).toBeInTheDocument();
  });
});
