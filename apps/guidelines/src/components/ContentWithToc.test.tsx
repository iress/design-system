import { render, screen } from '@testing-library/react';
import { ContentWithToc, PageSections } from './ContentWithToc';

vi.mock('./TableOfContents', () => ({
  TableOfContents: ({ levels }: { levels?: string[] }) => (
    <nav data-levels={levels?.join(',') ?? 'default'}>On this page</nav>
  ),
}));

describe('ContentWithToc', () => {
  it('renders the content beside the table of contents', () => {
    render(<ContentWithToc>Content</ContentWithToc>);

    expect(screen.getByText('Content')).toBeInTheDocument();
    expect(screen.getByRole('navigation')).toHaveAttribute(
      'data-levels',
      'default',
    );
  });
});

describe('PageSections', () => {
  it('lists only h2s', () => {
    render(<PageSections>Content</PageSections>);

    expect(screen.getByRole('navigation')).toHaveAttribute('data-levels', 'h2');
  });
});
