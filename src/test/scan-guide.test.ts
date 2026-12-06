import { describe, expect, it } from "vitest";
import { guidePhotoFor } from "@/components/scan-guide";

describe("scan guide photo", () => {
  it("uses a different photo for woman, man and diverse", () => {
    const set = new Set([guidePhotoFor("female"), guidePhotoFor("male"), guidePhotoFor("diverse")]);
    expect(set.size).toBe(3);
  });
  it("diverse shows the shared photo", () => {
    expect(guidePhotoFor("diverse")).toContain("diverse");
  });
});
