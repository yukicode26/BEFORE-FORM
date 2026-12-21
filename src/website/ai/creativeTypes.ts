// Environment-independent creative types shared by browser and server.
export const elements = ['palette', 'typography', 'artDirection', 'layout', 'motion'] as const;
export type Element = typeof elements[number];
export const labels: Record<Element, string> = {
  palette: 'Colour palette', typography: 'Typography', artDirection: 'Art direction', layout: 'Layout', motion: 'Motion',
};
export type Values = {
  palette: string[];
  typography: { display: string; body: string };
  artDirection: string;
  layout: string;
  motion: string;
};
export type Choice<K extends Element> = { value: Values[K]; source: string };
export type Decisions = { [K in Element]: Choice<K> };
export type Flags = Record<Element, boolean>;
