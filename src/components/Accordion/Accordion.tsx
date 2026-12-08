import type { ReactNode } from 'react';
import { Button, Disclosure, DisclosureGroup, DisclosurePanel, Heading } from 'react-aria-components/DisclosureGroup';

type AccordionProps = {
  items: readonly { id: string; title: string; content: ReactNode; disabled?: boolean }[];
  defaultExpandedIds?: readonly string[];
  allowMultiple?: boolean;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
};

export function Accordion({ items, defaultExpandedIds, allowMultiple = false, headingLevel = 3 }: AccordionProps) {
  return (
    <DisclosureGroup
      allowsMultipleExpanded={allowMultiple}
      defaultExpandedKeys={allowMultiple ? defaultExpandedIds : defaultExpandedIds?.slice(0, 1)}
      className="space-y-2"
    >
      {items.map(({ id, title, content, disabled }) => (
        <Disclosure key={id} id={id} isDisabled={disabled} className="group rounded-lg border border-border bg-surface text-foreground">
          <Heading level={headingLevel}>
            <Button
              slot="trigger"
              className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-4 py-2 text-left text-body font-semibold data-hovered:underline data-focus-visible:outline-2 data-focus-visible:-outline-offset-2 data-focus-visible:outline-focus-ring data-disabled:cursor-not-allowed data-disabled:text-muted"
            >
              <span>{title}</span>
              <svg aria-hidden="true" focusable="false" viewBox="0 0 16 16" className="pointer-events-none size-4 shrink-0 group-data-expanded:rotate-180" fill="none">
                <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Button>
          </Heading>
          <DisclosurePanel className="px-4 pb-4 text-body">{content}</DisclosurePanel>
        </Disclosure>
      ))}
    </DisclosureGroup>
  );
}
