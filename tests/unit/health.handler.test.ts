import { describe, expect, it } from "vitest";
import { getHealth } from "../../src/routers/health/health.handler.js";

describe("getHealth", () => {
  it("reports ok", () => {
    expect(getHealth()).toEqual({ status: "ok" });
  });
});
