import { FiAlertCircle } from 'react-icons/fi';
import './Alert.css';

export function Alert({ message }: { message: string }) {
  return (
    <div className="wl-alert" role="alert">
      <FiAlertCircle className="wl-alert__icon" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
