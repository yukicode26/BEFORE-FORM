
import { useId, useState, type FormEvent } from 'react';
import {
  Card,
  Badge,
  FormField,
  Checkbox,
  Button,
  Alert,
} from '../components';

export function SignupForm() {
  const [submittedName, setSubmittedName] = useState('');
  const titleId = useId();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);

    const name = String(formData.get('name') ?? '').trim();

    setSubmittedName(name);
    e.currentTarget.reset();
  }

  function handleChange() {
    setSubmittedName('');
  }

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h2 id={titleId} className="text-heading-2">
          Create account
        </h2>
        <Badge>Demo</Badge>
      </div>
      <p className="mt-2 text-caption text-muted">
        Try this demo with sample details. Submitting does not create an account or send your details.
      </p>

      <form
        aria-labelledby={titleId}
        onSubmit={handleSubmit}
        onChange={handleChange}
        className="mt-6 space-y-4"
      >
        <FormField
          label="Name"
          name="name"
          placeholder="Your name"
          autoComplete="name"
          pattern={'.*\\S.*'}
          title="Enter a name that includes a non-space character."
          required
        />

        <FormField
          label="Email"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
        />

        <Checkbox
          label="I agree to the terms"
          name="agree"
          required
        />

        <div className="pt-2">
          <Button type="submit">
            Create account
          </Button>
        </div>
      </form>

      {submittedName && (
        <div className="mt-4">
          <Alert variant="success">
            Thanks, {submittedName}! Your form has been submitted.
          </Alert>
        </div>
      )}
    </Card>
  );
}
