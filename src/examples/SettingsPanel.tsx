import { Accordion, Button, Card, Dialog, Switch, Tabs } from '../components';

export function SettingsPanel() {
  return (
    <Card className="w-full max-w-lg space-y-4">
      <h2 className="text-heading-2">Settings demo</h2>
      <Tabs
        label="Settings sections"
        items={[
          { id: 'preferences', label: 'Preferences', content: <Switch label="Show tips" defaultChecked /> },
          {
            id: 'help',
            label: 'Help',
            content: <Accordion items={[
              { id: 'storage', title: 'Are my settings saved?', content: 'This demo does not store your settings.' },
              { id: 'themes', title: 'How do I preview dark mode?', content: 'Use the Theme menu in Storybook.' },
            ]} />,
          },
        ]}
      />
      <Dialog triggerLabel="About these settings" title="About this demo" description="Settings stay in this preview.">
        {(close) => <Button variant="secondary" onClick={close}>Cancel</Button>}
      </Dialog>
    </Card>
  );
}
