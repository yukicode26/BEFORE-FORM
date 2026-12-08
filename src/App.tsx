import { Alert, Button, Card, Input, FormField, Badge, Checkbox } from './components';
import { useState } from 'react';
import { SignupForm } from './examples/SignupForm';

function App() {
  const [isChecked, setIsChecked] = useState(false);
  return (
    <main className="min-h-screen space-y-6 bg-background p-8">
      <h1 className="text-heading-1 text-foreground">
        My Design System
      </h1>

      <div className="flex gap-4">
        <Button variant="primary">Save</Button>
        <Button variant="secondary">Cancel</Button>
      </div>


      <div className="max-w-sm">
        <Input aria-label="Name" placeholder="Enter your name" />
      </div>

      <div className="max-w-sm">
        <FormField
          label="Email address"
          placeholder="Enter your email"
          errorMessage="Please enter a valid email address."
        />
      </div>

      <Card>
        <div className="space-y-4">
          <h2 className="text-heading-2">
            My first Card
          </h2>

          <p className="text-muted">
            This card uses our design system.
          </p>

          <Button>Learn more</Button>
        </div>
      </Card>


      <Card aria-labelledby="another-card-title">
        <h2
          id="another-card-title"
          className="text-heading-2"
        >
          Another Card
        </h2>

        <p className="mt-4 text-muted">
          This card has no button.
        </p>
      </Card>

      <div className="flex items-center gap-3">
        <Badge>New</Badge>
        <Badge variant="success">Completed</Badge>
        <Badge variant="error">Failed</Badge>
      </div>

      <div className="space-y-2">
        <Checkbox
          label="I agree to the terms"
          checked={isChecked}
          onChange={(e) => setIsChecked(e.target.checked)}
        />

        <p className="text-body text-muted">
          {isChecked ? 'Checked!' : 'Not checked'}
        </p>
      </div>

      <div className="space-y-3">
        <Alert variant="success">
          Your changes have been saved.
        </Alert>

        <Alert variant="error">
          Something went wrong. Please try again.
        </Alert>
      </div>

      <div className="max-w-md">
        <SignupForm />
      </div>

    </main>
  );
}

export default App;
