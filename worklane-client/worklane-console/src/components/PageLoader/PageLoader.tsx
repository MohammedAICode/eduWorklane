import { FiLoader } from 'react-icons/fi';
import './PageLoader.css';

export function PageLoader() {
  return (
    <div className="wl-page-loader" role="status" aria-label="Loading">
      <FiLoader className="wl-page-loader__spinner" />
    </div>
  );
}
