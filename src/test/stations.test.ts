import { describe, expect, it } from "vitest";

import { activeStation, sideAt, stationCoordinate, stations } from "@/journey/stations";

describe("career path", () => {
  it("follows the CV's order: degree, Flutter, Salesforce, robotics, then projects", () => {
    expect(stations.map((s) => s.id)).toEqual([
      "start", "greenwich", "flutter", "salesforce", "robotics", "projects", "contact",
    ]);
  });

  it("maps the scroll position to a station, also when sections differ in height", () => {
    const centers = [400, 1200, 2600, 3000];
    expect(stationCoordinate(centers, 0)).toBe(0);
    expect(stationCoordinate(centers, 400)).toBe(0);
    expect(stationCoordinate(centers, 800)).toBe(0.5);
    expect(stationCoordinate(centers, 1900)).toBe(1.5);
    expect(stationCoordinate(centers, 2800)).toBe(2.5);
    expect(stationCoordinate(centers, 99999)).toBe(3);
  });

  it("picks the nearest station and rests on its side of the track", () => {
    expect(activeStation(2.4)).toBe(2);
    expect(activeStation(2.6)).toBe(3);
    expect(activeStation(99)).toBe(stations.length - 1);
    stations.forEach((s, i) => expect(sideAt(i)).toBe(s.side));
    expect(sideAt(0.5)).toBe(0);
  });
});
