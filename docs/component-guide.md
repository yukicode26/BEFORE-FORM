# Component selection guide

Use this guide to choose and combine existing components. Open **Components → [component] → Docs** in [Storybook](../README.md#storybook-and-examples) for its API, states, and examples.

| Need | Use | Choose something else when |
| --- | --- | --- |
| Perform an action | `Button` | Use an anchor or a router link for navigation to a URL. |
| Render an input within an existing labelled control | `Input` | Use `FormField` when you need it to provide the visible label and inline error. |
| Build a labelled text-like field | `FormField` | Use `Checkbox` for consent or a boolean choice. |
| Offer a boolean choice | `Checkbox` | Use `RadioGroup` when a group allows only one choice. |
| Enter multiline text | `Textarea` | Use `FormField` for single-line text. |
| Choose from a native options list | `Select` | Use `RadioGroup` when the choices should stay visible. |
| Choose one visible option from a short list | `RadioGroup` | Use `Select` for a longer list. |
| Turn a setting on or off | `Switch` | Use `Checkbox` for consent or independent selections. |
| Pause the page for a focused task | `Dialog` | Use `Accordion` or inline content for details that can stay in the page. |
| Switch between related views on one page | `Tabs` | Use links for separate destinations or `Accordion` for independently collapsible sections. |
| Reveal and collapse related sections | `Accordion` | Leave essential content visible when hiding it would make the task harder. |
| Group related content visually | `Card` | Use a semantic section or article when the wrapper itself needs document meaning. |
| Label a short category or status | `Badge` | Use `Alert` for feedback that should be announced. |
| Report the outcome of an action | `Alert` | Use the field's inline error when feedback is about one input. |
| Centre content with consistent side gutters | `Container` | Use a grid or flex layout when arranging siblings inside it. |
| Group a page section with vertical spacing and a theme background | `Section` | Use local spacing utilities for small groups inside a section. |

## Import and compose

Import through the [public entry point](../src/components/index.ts). Use the relative path from your file. This example is for a file in `src/examples`.

```tsx
import { Button, Card, Checkbox, FormField } from '../components';

<Card>
  <form className="space-y-4">
    <FormField label="Email address" type="email" name="email" autoComplete="email" required />
    <Checkbox label="Send me email updates" name="updates" />
    <Button type="submit">Save preferences</Button>
  </form>
</Card>;
```

- Use the parent layout for spacing between components. Keep field validation beside the relevant field and render an Alert near the form for feedback about the whole submission. See [ContactForm](../src/examples/ContactForm.tsx) for a form that combines all four specialised controls.
- Use `FormField` with native input props. Label `Textarea` and `Select` with `htmlFor` and `id`, and connect help or errors with `aria-describedby`. Use `error` to mark an invalid state alongside a text explanation.
- Give each `RadioGroup` a distinct name within its form and a descriptive legend. Give each `Switch` a stable label that is the same in both states.
- Pair a primary Button with a secondary Button when both perform actions. A Cancel action can be a Button when it changes local state. If it takes the user to another URL, use a link.
- Use a Badge next to the item it describes. Keep it short and include the status in words.
- Follow [SettingsPanel](../src/examples/SettingsPanel.tsx) for composition. Use stable IDs for tab and accordion items, fit accordion headings into the page outline, and keep a named dismissal action inside a dialog. Add Cancel or Save actions using the dialog's close callback.

## Layout composition

Use a Section for the full-width background and vertical rhythm. Place a Container inside it when the content needs side gutters and a readable width. See [LandingPage](../src/examples/LandingPage.tsx) for a complete example.

```tsx
import { Container, Section } from '../components';

<Section variant="surface" spacing="lg" aria-labelledby="features-title">
  <Container size="xl" className="space-y-4">
    <h2 id="features-title" className="text-heading-2">Features</h2>
    <p className="max-w-prose">Explore the available components.</p>
  </Container>
</Section>;
```

- Container accepts native div attributes and refs. Its maximum widths are `sm` 36rem (576px), `md` 48rem (768px), `lg` 64rem (1,024px, default), and `xl` 80rem (1,280px). `full` fills the parent with no maximum. Widths include side padding. Padding per edge is 16px by default, 24px from 640px, and 32px from 1,024px at default settings.
- Section accepts native section attributes and refs. Its `default` and `surface` variants use the theme's background and surface roles. Vertical padding per edge is shown below. Use `aria-labelledby` with a visible heading for sections that should be named landmarks.

| Section spacing | Below 640px | From 640px |
| --- | ---: | ---: |
| `sm` | 24px | 32px |
| `md` (default) | 32px | 48px |
| `lg` | 48px | 64px |
| `xl` | 64px | 96px |

## Interactive primitives

Dialog, Tabs, and Accordion use [React Aria Components](https://react-aria.adobe.com/styling) for focus management, keyboard input, and accessible relationships. The public components accept design system props. Tailwind and semantic tokens supply all styling. Existing form controls stay native.

## Accessibility responsibilities

- Provide a visible label for each field where possible. FormField links its label automatically. For standalone Input, link a label to its unique `id` or supply an accessible name. A placeholder does not replace a label.
- Give actions clear names, keep focus visible, and preserve native keyboard behaviour. Confirm that Tab follows the intended order.
- Use text for status and errors. Associate separate field hints and errors with `aria-describedby` and preserve the Alert role for feedback that needs to be announced.
- Preview both themes, including focus, disabled, and error states. Use the existing [semantic tokens](../README.md#design-tokens) when styling.

## Extend or create

Compose existing components first. Extend a shared component when the same semantic control needs a reusable capability that composition or native props cannot provide. Preserve its API and keyboard behaviour, then update its Docs, stories, and relevant tests.

Create a shared component only when there is a distinct, reusable interaction or semantic pattern that the inventory cannot cover. Keep page-specific layouts in their own feature or example.
