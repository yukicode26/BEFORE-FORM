import type { Manifests } from 'storybook/internal/types';
import { readFileSync } from 'node:fs';

const packageName: string = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).name;
const packageImport = /^import (\{[^\n]+\}) from '([^']+)';$/m;

export function experimental_manifests(manifests: Manifests): Manifests {
  for (const component of Object.values(manifests.components?.components ?? {})) {
    const generated = component.import?.match(packageImport);
    if (!component.import || !generated || generated[2] !== packageName) continue;

    const [statement, bindings] = generated;
    if (component.id.startsWith('components-') || component.id === 'design-tokens-appearance') {
      component.import = component.import.replace(statement, `import ${bindings} from './components/index.ts';`);
      if (component.id === 'components-dialog') {
        // The Cancel example's Button is already included in the public import.
        component.import = component.import.replace("\nimport { Button } from '../Button/Button';", '');
      }
    } else if (component.id === 'examples-app') {
      component.import = component.import.replace(statement, "import App from './App.tsx';");
    } else if (component.id.startsWith('examples-')) {
      component.import = component.import.replace(statement, `import ${bindings} from './examples/${component.name}.tsx';`);
    } else if (component.id.startsWith('design-tokens-')) {
      // These token demos are defined inside their story files.
      component.import = component.import.replace(statement, '').trim() || undefined;
    }
  }

  return manifests;
}
