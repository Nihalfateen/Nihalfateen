// The career path: one station per chapter, in the order a visitor travels them. No React, no three.js here.

export type Station = {
  id: string;
  /** Short name on the route map. */
  label: string;
  /** Year mark on the route map; empty where the CV gives no date. */
  year: string;
  /** Which side of the track the station's object stands on: 1 right, -1 left. The text sits on the other side. */
  side: 1 | -1;
};

export const stations: Station[] = [
  { id: "start", label: "Start", year: "", side: 1 },
  { id: "greenwich", label: "Engineering degree", year: "2018", side: -1 },
  { id: "flutter", label: "Flutter", year: "", side: 1 },
  { id: "salesforce", label: "Salesforce", year: "2023", side: -1 },
  { id: "robotics", label: "Robotics MSc", year: "2025", side: 1 },
  { id: "projects", label: "AI projects", year: "", side: -1 },
  { id: "contact", label: "Toolkit & contact", year: "", side: 1 },
];

/** Distance between two stations along the track, in metres of the 3D world. */
export const STATION_GAP = 16;

/**
 * Where the visitor is on the path, as a station number with a fraction (2.5 is halfway from station 2 to 3).
 * `centers` are the vertical centres of the page's sections, top to bottom; `y` is the centre of the window.
 */
export function stationCoordinate(centers: readonly number[], y: number): number {
  const last = centers.length - 1;
  if (last < 0) return 0;
  const first = centers[0] ?? 0;
  if (y <= first) return 0;
  for (let i = 0; i < last; i += 1) {
    const a = centers[i] ?? 0;
    const b = centers[i + 1] ?? a;
    if (y <= b) return b === a ? i : i + (y - a) / (b - a);
  }
  return last;
}

/** The station the visitor is at: the nearest one. */
export function activeStation(coordinate: number): number {
  return Math.min(stations.length - 1, Math.max(0, Math.round(coordinate)));
}

/** The side the camera favours between two stations, eased so it swings over mid-way and rests at each stop. */
export function sideAt(coordinate: number): number {
  const c = Math.min(stations.length - 1, Math.max(0, coordinate));
  const i = Math.floor(c);
  const f = c - i;
  const a = stations[i]?.side ?? 1;
  const b = stations[Math.min(stations.length - 1, i + 1)]?.side ?? a;
  const e = f * f * (3 - 2 * f);
  return a + (b - a) * e;
}

/** Where a station stands in the 3D world: the track winds a little as it runs away from the start. */
export function stationPosition(index: number): [x: number, y: number, z: number] {
  return [Math.sin(index * 1.1) * 2.5, 0, -index * STATION_GAP];
}
