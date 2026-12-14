import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../state/auth';
import { useLocale } from '../state/locale';

export function LoginPage() {
  const { t } = useLocale();
  const { user, login, initializing } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const redirect = searchParams.get('redirect') || '/';
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!initializing && user) {
      navigate(redirect, { replace: true });
    }
  }, [initializing, user, navigate, redirect]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await login(username, password);
      navigate(redirect, { replace: true });
    } catch {
      setError(t('loginError'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login-layout" id="main-content">
      <div className="card login-card">
        <h1 className="login-card__title">{t('loginTitle')}</h1>
        <p className="login-card__hint">{t('loginHint')}</p>
        <form onSubmit={onSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="login-username">{t('username')}</label>
            <input
              id="login-username"
              name="username"
              autoComplete="username"
              value={username}
              data-testid="login-username"
              onChange={(event) => setUsername(event.target.value)}
              placeholder="admin"
            />
          </div>
          <div className="form-field">
            <label htmlFor="login-password">{t('password')}</label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              data-testid="login-password"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="demo1234"
            />
          </div>
          {error ? (
            <p className="form-error" role="alert" data-testid="login-error">
              {error}
            </p>
          ) : null}
          <button type="submit" className="button button--primary" style={{ width: '100%' }} disabled={submitting} data-testid="login-submit">
            {submitting ? t('signingIn') : t('signIn')}
          </button>
        </form>
      </div>
    </main>
  );
}
