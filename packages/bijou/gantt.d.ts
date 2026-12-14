import type { BijouContext, StylePort, Surface } from '@flyingrobots/bijou';

export interface GanttLanes {
  readonly selected?: string;
  readonly intervals: Readonly<Record<string, {
    readonly lane: string;
    readonly phase: string;
    readonly color?: string;
    readonly laneColor?: string;
  }>>;
}

export interface GanttCell {
  readonly lane: string;
  readonly phase: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly selected: boolean;
}

export interface LaneTerminalOptions {
  ctx?: BijouContext;
  style?: StylePort;
  width?: number;
  gantt?: GanttLanes;
}

export interface LaneTerminalResult {
  surface: Surface;
  geometry?: ReadonlyMap<string, GanttCell>;
  text: string;
  width: number;
  height: number;
}

/** Render a Mermaid Gantt diagram. Supply gantt for grouped, selectable lanes. */
export declare function renderGanttToSurface(source: string, options?: LaneTerminalOptions): LaneTerminalResult;
