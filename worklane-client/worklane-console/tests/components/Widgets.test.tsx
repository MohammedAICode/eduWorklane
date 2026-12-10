import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from '../../src/components/ConfirmDialog/ConfirmDialog';
import { DataTable } from '../../src/components/DataTable/DataTable';
import { Drawer } from '../../src/components/Drawer/Drawer';
import { FilterTabs } from '../../src/components/FilterTabs/FilterTabs';
import { IconButton } from '../../src/components/IconButton/IconButton';
import { Pagination } from '../../src/components/Pagination/Pagination';
import { StatusBadge } from '../../src/components/StatusBadge/StatusBadge';
import { TextField } from '../../src/components/TextField/TextField';

describe('Drawer', () => {
  it('shows its content and closes from the button and the scrim', async () => {
    const onClose = vi.fn();
    const { container } = render(
      <Drawer title="New" subtitle="Sub" onClose={onClose} footer={<span>foot</span>}>
        body
      </Drawer>,
    );
    expect(screen.getByRole('dialog', { name: 'New' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    await userEvent.click(container.querySelector('.wl-drawer__scrim')!);
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe('ConfirmDialog', () => {
  it('confirms, cancels and shows an error', async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <ConfirmDialog
        title="Sure?"
        body="Body"
        confirmLabel="Do it"
        error="Nope"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Nope');
    await userEvent.click(screen.getByRole('button', { name: 'Do it' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onCancel).toHaveBeenCalledOnce();
  });
});

describe('DataTable', () => {
  it('shows columns, rows and the empty message', () => {
    const { rerender } = render(
      <DataTable columns={['A', 'B']} empty="Nothing" isEmpty={false}>
        <tr>
          <td>row</td>
        </tr>
      </DataTable>,
    );
    expect(screen.getByText('A')).toBeInTheDocument();
    expect(screen.getByText('row')).toBeInTheDocument();
    expect(screen.queryByText('Nothing')).not.toBeInTheDocument();
    rerender(
      <DataTable columns={['A']} empty="Nothing" isEmpty>
        {null}
      </DataTable>,
    );
    expect(screen.getByText('Nothing')).toBeInTheDocument();
  });
});

describe('FilterTabs', () => {
  it('marks the active tab, shows counts and reports changes', async () => {
    const onChange = vi.fn();
    render(
      <FilterTabs
        tabs={[
          { key: 'ALL', label: 'All', count: 5 },
          { key: 'ACTIVE', label: 'Active' },
        ]}
        active="ALL"
        onChange={onChange}
      />,
    );
    expect(screen.getByRole('tab', { name: /All/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('5')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('tab', { name: 'Active' }));
    expect(onChange).toHaveBeenCalledWith('ACTIVE');
  });
});

describe('Pagination', () => {
  it('shows the range and moves between pages', async () => {
    const onChange = vi.fn();
    render(<Pagination page={2} pageSize={8} total={20} onChange={onChange} />);
    expect(screen.getByText('Showing 9–16 of 20 tenants')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Previous' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(onChange).toHaveBeenNthCalledWith(1, 1);
    expect(onChange).toHaveBeenNthCalledWith(2, 3);
  });

  it('disables both buttons at the edges and handles an empty list', () => {
    render(<Pagination page={1} pageSize={8} total={0} onChange={vi.fn()} />);
    expect(screen.getByText('Showing 0–0 of 0 tenants')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });
});

describe('small pieces', () => {
  it('renders a status badge and an icon button', async () => {
    const onClick = vi.fn();
    render(
      <>
        <StatusBadge label="Active" tone="success" />
        <IconButton label="Edit" onClick={onClick}>
          x
        </IconButton>
      </>,
    );
    expect(screen.getByText('Active')).toHaveClass('wl-badge--success');
    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('shows a hint and suffix on a text field', () => {
    render(<TextField label="URL" hint="Help text" suffix=".worklane.app" />);
    expect(screen.getByText('Help text')).toBeInTheDocument();
    expect(screen.getByText('.worklane.app')).toBeInTheDocument();
  });
});
