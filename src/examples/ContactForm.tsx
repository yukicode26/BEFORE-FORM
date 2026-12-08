import { useId, useState, type FormEvent } from 'react';
import { Alert, Button, Card, FormField, RadioGroup, Select, Switch, Textarea } from '../components';

export function ContactForm() {
  const id = useId();
  const [submitted, setSubmitted] = useState(false);
  const titleId = `${id}-title`;
  const topicId = `${id}-topic`;
  const messageId = `${id}-message`;
  const hintId = `${id}-message-hint`;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.reset();
    setSubmitted(true);
  }

  return (
    <Card className="w-full max-w-md">
      <h2 id={titleId} className="text-heading-2">Contact form demo</h2>
      <p className="mt-2 text-caption text-muted">Use sample details. This demo does not send your message.</p>

      <form
        aria-labelledby={titleId}
        className="mt-6 space-y-4"
        onSubmit={handleSubmit}
        onChange={() => setSubmitted(false)}
      >
        <FormField label="Email address" name="email" type="email" autoComplete="email" required />

        <div className="grid gap-2">
          <label htmlFor={topicId} className="text-caption font-medium">Topic</label>
          <Select id={topicId} name="topic" defaultValue="" required>
            <option value="" disabled>Choose a topic</option>
            <optgroup label="Product">
              <option value="feedback">Feedback</option>
              <option value="question">Question</option>
            </optgroup>
          </Select>
        </div>

        <div className="grid gap-2">
          <label htmlFor={messageId} className="text-caption font-medium">Message</label>
          <Textarea id={messageId} name="message" rows={4} aria-describedby={hintId} required />
          <p id={hintId} className="text-caption text-muted">Use sample details only.</p>
        </div>

        <RadioGroup
          legend="Reply preference"
          name="reply"
          options={[{ value: 'email', label: 'Reply by email' }, { value: 'none', label: 'No reply needed' }]}
          required
        />
        <div>
          <Switch label="Include a copy" name="copy" />
        </div>
        <Button type="submit">Try demo submission</Button>
      </form>

      {submitted && <Alert className="mt-4">Demo complete. No message was sent.</Alert>}
    </Card>
  );
}
