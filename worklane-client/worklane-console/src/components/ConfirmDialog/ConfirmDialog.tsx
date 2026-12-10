import { FiPower } from 'react-icons/fi';
import { TEXT } from '../../constants/console';
import { Alert } from '../Alert/Alert';
import { Button } from '../Button/Button';
import './ConfirmDialog.css';

interface ConfirmDialogProps {
  title: string;
  body: string;
  confirmLabel: string;
  danger?: boolean;
  loading?: boolean;
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  title,
  body,
  confirmLabel,
  danger = false,
  loading = false,
  error = '',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <div className="wl-dialog">
      <div className="wl-dialog__scrim" onClick={onCancel} aria-hidden="true" />
      <div className="wl-dialog__panel" role="alertdialog" aria-modal="true" aria-label={title}>
        <span className="wl-dialog__icon">
          <FiPower aria-hidden="true" />
        </span>
        <h2 className="wl-dialog__title">{title}</h2>
        <p className="wl-dialog__body">{body}</p>
        {error && <Alert message={error} />}
        <div className="wl-dialog__actions">
          <Button variant="ghost" compact onClick={onCancel}>
            {TEXT.tenants.cancel}
          </Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            compact
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
