import { useRef, useState, type FormEvent } from 'react';
import { Card, FormField, Button, Alert } from '../components';

type LoginFormProps = {
  login?: (credentials: { email: string; password: string }) => Promise<void>;
};

async function mockLogin({ email, password }: Parameters<NonNullable<LoginFormProps['login']>>[0]) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  if (email !== 'demo@example.com' || password !== 'demo-password') {
    throw new Error('Invalid demo credentials');
  }
}

export function LoginForm({ login = mockLogin }: LoginFormProps) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'success'>('idle');
  const submitting = useRef(false);
  const loading = status === 'loading';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (submitting.current || !form.reportValidity()) return;

    const formData = new FormData(form);
    submitting.current = true;
    setStatus('loading');

    try {
      await login({
        email: String(formData.get('email') ?? '').trim(),
        password: String(formData.get('password') ?? ''),
      });
      form.reset();
      setStatus('success');
    } catch {
      setStatus('error');
    } finally {
      submitting.current = false;
    }
  }

  function handleChange() {
    if (status === 'error' || status === 'success') setStatus('idle');
  }

  return (
    <Card className="w-full max-w-sm text-foreground">
      <h2 className="text-heading-2">Log in</h2>
      <form onSubmit={handleSubmit} onChange={handleChange} aria-busy={loading} className="mt-6 space-y-4">
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="username"
          placeholder="you@example.com"
          required
          disabled={loading}
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          disabled={loading}
        />
        <Button type="submit" loading={loading}>Log in</Button>
      </form>
      {status === 'error' && (
        <Alert variant="error" className="mt-4">
          Could not log in. Check your email and password and try again.
        </Alert>
      )}
      {status === 'success' && (
        <Alert variant="success" className="mt-4">Demo login successful.</Alert>
      )}
    </Card>
  );
}
