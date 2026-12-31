import type { MathWidgetPlugin, WidgetRegistryEntry } from './types';
import { createBodmasBracketWidget } from './bodmasBracketWidget';
import { createMultiplicationAreaWidget } from './multiplicationAreaWidget';
import { createNumberLineWidget } from './numberLineWidget';
import { createFractionBarWidget, createRatioPercentWidget } from './fractionProportionWidget';
import { createAveragesSeesawWidget, createBalanceAlgebraWidget } from './balanceScaleWidget';
import { createExpLogWidget, createVisualGeometryWidget } from './growthGeometryWidget';
import { createCoordinateGridWidget } from './coordinateGridWidget';
import { createAngleTransversalWidget } from './angleTransversalWidget';
import { createCircleSectorWidget, createSolidNetWidget } from './circleAndSolidWidget';

export const WIDGET_REGISTRY: Record<string, WidgetRegistryEntry> = {
  'number-line-hopper': {
    id: 'number-line-hopper',
    title: 'Number-Line Hopper & Unit Floor',
    tier: 0,
    implemented: true,
    factory: createNumberLineWidget,
  },
  'multiplication-area-grid': {
    id: 'multiplication-area-grid',
    title: 'Multiplication Area Grid',
    tier: 0,
    implemented: true,
    factory: createMultiplicationAreaWidget,
  },
  'bodmas-bracket-builder': {
    id: 'bodmas-bracket-builder',
    title: 'BODMAS Priority Bracket Builder',
    tier: 0,
    implemented: true,
    factory: createBodmasBracketWidget,
  },
  'fraction-bar-slicer': {
    id: 'fraction-bar-slicer',
    title: 'Fractions Bar Slicer',
    tier: 1,
    implemented: true,
    factory: createFractionBarWidget,
  },
  'ratio-percent-bar': {
    id: 'ratio-percent-bar',
    title: 'Percentages & Ratios Multiplier Rail',
    tier: 1,
    implemented: true,
    factory: createRatioPercentWidget,
  },
  'averages-seesaw': {
    id: 'averages-seesaw',
    title: 'Averages Torque Seesaw',
    tier: 2,
    implemented: true,
    factory: createAveragesSeesawWidget,
  },
  'balance-scale-algebra': {
    id: 'balance-scale-algebra',
    title: 'Symmetric Balance-Scale Algebra',
    tier: 3,
    implemented: true,
    factory: createBalanceAlgebraWidget,
  },
  'exp-log-doubling-slider': {
    id: 'exp-log-doubling-slider',
    title: 'Exponential & Logarithm Curve Scrubber',
    tier: 3,
    implemented: true,
    factory: createExpLogWidget,
  },
  'draggable-visual-geometry': {
    id: 'draggable-visual-geometry',
    title: 'Draggable Shear Geometry Canvas',
    tier: 4,
    implemented: true,
    factory: createVisualGeometryWidget,
  },
  'coordinate-grid': {
    id: 'coordinate-grid',
    title: 'Interactive Coordinate Plane',
    tier: 4,
    implemented: true,
    factory: createCoordinateGridWidget,
  },
  'angle-transversal': {
    id: 'angle-transversal',
    title: 'Parallel Transversal & Trigonometry Ladder',
    tier: 4,
    implemented: true,
    factory: createAngleTransversalWidget,
  },
  'circle-sector-slicer': {
    id: 'circle-sector-slicer',
    title: 'Circle Sector & Arc Slicer',
    tier: 4,
    implemented: true,
    factory: createCircleSectorWidget,
  },
  'solid-net-builder': {
    id: 'solid-net-builder',
    title: '3D Solid Net & Layer Stacker',
    tier: 4,
    implemented: true,
    factory: createSolidNetWidget,
  },
};

export function createWidgetPlugin(widgetId: string): MathWidgetPlugin {
  const entry = WIDGET_REGISTRY[widgetId];
  if (!entry) {
    return createBodmasBracketWidget();
  }
  return entry.factory();
}
