import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DocumentList } from './DocumentList';

vi.mock('@/lib/api-client', () => ({
  apiClient: {
    getDocuments: vi.fn().mockResolvedValue([
      {
        filename: 'test.pdf',
        filepath: 'docs/test.pdf',
        file_type: 'pdf',
        indexed_at: new Date().toISOString(),
        status: 'indexed'
      }
    ]),
    rescan: vi.fn(),
  }
}));

describe('DocumentList', () => {
  it('renders list of documents', async () => {
    render(<DocumentList />);
    expect(await screen.findByText('test.pdf')).toBeDefined();
  });
});
