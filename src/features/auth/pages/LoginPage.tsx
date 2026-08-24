import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/app/providers/AuthProvider';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import styles from './LoginPage.module.css';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const validate = (): string | null => {
    if (!email.trim()) return 'El correo es obligatorio.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Ingresa un correo válido.';
    if (password.length < 6) return 'La contraseña debe tener al menos 6 caracteres.';
    return null;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    setError(null);
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const result = await signIn(email.trim(), password);
      if (result.error) {
        setError(
          result.error.includes('Invalid login')
            ? 'Correo o contraseña incorrectos.'
            : 'No se pudo iniciar sesión. Intenta de nuevo.'
        );
        return;
      }
      void navigate('/', { replace: true });
    } catch {
      setError('Ocurrió un error inesperado. Verifica tu conexión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.authShell}>
      <div className={styles.authCard}>
        <div className={styles.logo} aria-hidden="true">
          <span>NV</span>
        </div>
        <p className={styles.eyebrow}>Agenda privada</p>
        <h1 className={styles.title}>Nails Studio Vale</h1>
        <p className={styles.subtitle}>Ingresa con tu correo para administrar tus citas.</p>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <Input
            label="Correo"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            inputMode="email"
            disabled={loading}
            error={error?.includes('correo') ? error : undefined}
            required
          />
          <Input
            label="Contraseña"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            minLength={6}
            disabled={loading}
            error={error && !error.includes('correo') ? error : undefined}
            required
          />

          {error && (
            <div className={styles.errorMessage} role="alert" aria-live="assertive">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <Button
            type="submit"
            fullWidth
            size="lg"
            loading={loading}
            disabled={loading || !email.trim() || password.length < 6}
          >
            Entrar
          </Button>
        </form>

        <p className={styles.footerNote}>
          Las cuentas nuevas se crean desde el panel de administración.
        </p>
      </div>
    </div>
  );
};