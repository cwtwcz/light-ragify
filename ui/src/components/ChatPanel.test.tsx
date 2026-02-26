import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ChatPanel } from './ChatPanel';

// Mock scrollIntoView
window.HTMLElement.prototype.scrollIntoView = vi.fn();

describe('ChatPanel', () => {
  it('renders initial state correctly', () => {
    render(<ChatPanel mode="hybrid" />);
    expect(screen.getByText('How can I help you?')).toBeDefined();
    expect(screen.getByPlaceholderText('Ask anything about your documents...')).toBeDefined();
  });
});
