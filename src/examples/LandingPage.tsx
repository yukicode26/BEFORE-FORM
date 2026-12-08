import { useId } from 'react';
import { Accordion, Card, Container, Section } from '../components';
import { ContactForm } from './ContactForm';

const features = [
  { title: 'Theme tokens', description: 'Use the same colour roles in light and dark themes.' },
  { title: 'Accessible controls', description: 'Build forms with labelled fields and native keyboard behaviour.' },
  { title: 'Responsive layouts', description: 'Keep a readable content width and give sections room to breathe.' },
];

const questions = [
  {
    id: 'theme',
    title: 'How do I preview the dark theme?',
    content: 'Choose Dark from the Theme toolbar in Storybook.',
  },
  {
    id: 'contact',
    title: 'Does the contact demo send messages?',
    content: 'The form validates sample details and displays feedback in the browser.',
  },
];

export function LandingPage() {
  const id = useId();
  const featuresTitle = `${id}-features`;
  const faqTitle = `${id}-faq`;
  const contactTitle = `${id}-contact-title`;
  const contactId = `${id}-contact`;

  return (
    <main>
      <Section spacing="xl">
        <Container className="space-y-4">
          <h1 className="text-heading-1">Build with the design system</h1>
          <p className="max-w-prose text-body text-muted">
            Explore reusable React components for accessible forms, responsive layouts, and light and dark themes.
          </p>
          <a
            href={`#${contactId}`}
            className="inline-block rounded-sm font-semibold text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus-ring"
          >
            Jump to the contact demo
          </a>
        </Container>
      </Section>

      <Section variant="surface" spacing="lg" aria-labelledby={featuresTitle}>
        <Container className="space-y-6">
          <h2 id={featuresTitle} className="text-heading-2">What you can build with</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {features.map(({ title, description }) => (
              <Card key={title} className="space-y-2">
                <h3 className="text-body font-semibold">{title}</h3>
                <p className="text-body text-muted">{description}</p>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      <Section spacing="lg" aria-labelledby={faqTitle}>
        <Container size="md" className="space-y-6">
          <h2 id={faqTitle} className="text-heading-2">Frequently asked questions</h2>
          <Accordion items={questions} headingLevel={3} />
        </Container>
      </Section>

      <Section id={contactId} variant="surface" spacing="lg" aria-labelledby={contactTitle}>
        <Container className="grid gap-6 md:grid-cols-2 md:items-start">
          <div className="space-y-3">
            <h2 id={contactTitle} className="text-heading-2">Try the contact form</h2>
            <p className="max-w-prose text-body text-muted">
              Fill in the demo to see how the form fields, validation, and feedback work together.
            </p>
          </div>
          <ContactForm />
        </Container>
      </Section>
    </main>
  );
}
