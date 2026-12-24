import { describe, expect, it } from "vitest";
import { createNoteSchema } from "./schema.js";

describe("createNoteSchema", () => {
  it("menerima text yang valid", () => {
    const result = createNoteSchema.safeParse({ text: "belajar" });
    expect(result.success).toBe(true);
  });

  it.each([
    ["string kosong", { text: "" }],
    ["hanya spasi", { text: "   " }],
    ["bukan string", { text: 123 }],
    ["tanpa field text", {}],
    ["body undefined", undefined],
  ])("menolak %s", (_nama, input) => {
    const result = createNoteSchema.safeParse(input);
    expect(result.success).toBe(false);
  });
});