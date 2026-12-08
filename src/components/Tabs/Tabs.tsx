import type { ReactNode } from 'react';
import { Tabs as AriaTabs, TabList, Tab, TabPanel, TabPanels } from 'react-aria-components/Tabs';

type TabsProps = {
  label: string;
  items: readonly { id: string; label: string; content: ReactNode; disabled?: boolean }[];
  selectedId?: string;
  defaultSelectedId?: string;
  onSelectionChange?: (id: string) => void;
  keyboardActivation?: 'automatic' | 'manual';
};

export function Tabs({
  label,
  items,
  selectedId,
  defaultSelectedId,
  onSelectionChange,
  keyboardActivation = 'automatic',
}: TabsProps) {
  return (
    <AriaTabs
      orientation="horizontal"
      keyboardActivation={keyboardActivation}
      selectedKey={selectedId}
      defaultSelectedKey={defaultSelectedId}
      onSelectionChange={(key) => {
        if (typeof key === 'string') onSelectionChange?.(key);
      }}
    >
      <TabList aria-label={label} className="flex gap-1 overflow-x-auto border-b border-border p-1">
        {items.map(({ id, label, disabled }) => (
          <Tab
            key={id}
            id={id}
            isDisabled={disabled}
            className="flex min-h-11 shrink-0 cursor-pointer items-center rounded-t-lg border-b-2 border-transparent px-3 text-caption text-foreground data-hovered:bg-surface data-selected:border-current data-selected:bg-surface data-selected:font-semibold data-focus-visible:outline-2 data-focus-visible:-outline-offset-2 data-focus-visible:outline-focus-ring data-disabled:cursor-not-allowed data-disabled:text-muted"
          >
            {label}
          </Tab>
        ))}
      </TabList>
      <TabPanels>
        {items.map(({ id, content }) => (
          <TabPanel key={id} id={id} className="min-w-0 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring">
            {content}
          </TabPanel>
        ))}
      </TabPanels>
    </AriaTabs>
  );
}
