import { type FormEvent, useState } from 'react';
import { FiLock, FiUser } from 'react-icons/fi';
import { useLocation, useNavigate } from 'react-router-dom';
import { Alert } from '../../components/Alert/Alert';
import { AuthShowcase } from '../../components/AuthShowcase/AuthShowcase';
import { Button } from '../../components/Button/Button';
import { Logo } from '../../components/Logo/Logo';
import { TextField } from '../../components/TextField/TextField';
import { ThemeToggle } from '../../components/ThemeToggle/ThemeToggle';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../utils/error';
import './LoginPage.css';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(username.trim(), password);
      navigate(location.state?.from?.pathname ?? ROUTES.HOME, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <main className="wl-login">
      <section className="wl-login__panel">
        <header className="wl-login__header">
          <Logo size="sm" withName />
          <ThemeToggle />
        </header>
        <div className="wl-login__body">
          <div className="wl-login__intro">
            <h1 className="wl-login__title">Sign in</h1>
            <p className="wl-login__subtitle">
              Welcome back. Enter your credentials to open the Worklane console.
            </p>
          </div>
          <form className="wl-login__form" onSubmit={handleSubmit}>
            {error && <Alert message={error} />}
            <TextField
              label="Username"
              icon={<FiUser />}
              placeholder="Enter your username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              autoFocus
              required
            />
            <TextField
              label="Password"
              type="password"
              icon={<FiLock />}
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
            <Button type="submit" loading={submitting}>
              Sign in
            </Button>
          </form>
        </div>
      </section>
      <AuthShowcase />
    </main>
  );
}
