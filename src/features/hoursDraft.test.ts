import { describe, expect, it } from "vitest";
import { parseHoursDraft } from "./hoursDraft";

describe("parseHoursDraft", () => {
  it("accepts a point or a comma as decimal separator", () => {
    expect(parseHoursDraft("2,5")).toEqual({ hours: 2.5 });
    expect(parseHoursDraft("2.5")).toEqual({ hours: 2.5 });
    expect(parseHoursDraft("0,5")).toEqual({ hours: 0.5 });
    expect(parseHoursDraft("0.5")).toEqual({ hours: 0.5 });
    expect(parseHoursDraft("1,5")).toEqual({ hours: 1.5 });
  });

  it("accepts whole hours and trims surrounding spaces", () => {
    expect(parseHoursDraft("2")).toEqual({ hours: 2 });
    expect(parseHoursDraft("3")).toEqual({ hours: 3 });
    expect(parseHoursDraft("  2,5  ")).toEqual({ hours: 2.5 });
  });

  it("accepts both ends of the range", () => {
    expect(parseHoursDraft("0,5")).toEqual({ hours: 0.5 });
    expect(parseHoursDraft("12")).toEqual({ hours: 12 });
    expect(parseHoursDraft("11,5")).toEqual({ hours: 11.5 });
  });

  it("rejects an amount just outside the range", () => {
    expect(parseHoursDraft("0,4")).toEqual({ error: "out-of-range" });
    expect(parseHoursDraft("0")).toEqual({ error: "out-of-range" });
    expect(parseHoursDraft("12,5")).toEqual({ error: "out-of-range" });
    expect(parseHoursDraft("13")).toEqual({ error: "out-of-range" });
  });

  it("rejects a value that is not a multiple of half an hour", () => {
    expect(parseHoursDraft("2,3")).toEqual({ error: "not-half-step" });
    expect(parseHoursDraft("2.25")).toEqual({ error: "not-half-step" });
    expect(parseHoursDraft("0,7")).toEqual({ error: "not-half-step" });
  });

  it("reports an empty draft for empty and blank input", () => {
    expect(parseHoursDraft("")).toEqual({ error: "empty" });
    expect(parseHoursDraft("   ")).toEqual({ error: "empty" });
    expect(parseHoursDraft("\t\n")).toEqual({ error: "empty" });
  });

  it("reports not-a-number for text that is not a decimal amount", () => {
    expect(parseHoursDraft("dos")).toEqual({ error: "not-a-number" });
    expect(parseHoursDraft("2,5 h")).toEqual({ error: "not-a-number" });
    expect(parseHoursDraft("2,5,5")).toEqual({ error: "not-a-number" });
    expect(parseHoursDraft("-1")).toEqual({ error: "not-a-number" });
    expect(parseHoursDraft("2 5")).toEqual({ error: "not-a-number" });
  });
});
