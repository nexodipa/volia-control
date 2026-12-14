import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ATLAS_REGIONS } from "../lib/osteo-regions.ts";
import {
  BONE_QUALITY_INFO,
  REGION_CLIP_RANGES,
  REGION_LANDMARKS_3D,
  clipRangeForRegion,
  landmarksForRegion,
  validateLandmarks3D,
} from "../lib/osteo-landmarks-3d.ts";

describe("osteo-landmarks-3d", () => {
  it("cubre las 8 regiones anatómicas con zoneId válidos, pines finitos y rangos de corte", () => {
    const errors = validateLandmarks3D(REGION_LANDMARKS_3D, REGION_CLIP_RANGES, ATLAS_REGIONS);
    assert.deepEqual(errors, []);
    for (const reg of ATLAS_REGIONS) {
      assert.equal(landmarksForRegion(reg.sceneId).length, 4);
      const clip = clipRangeForRegion(reg.sceneId);
      assert.ok(clip.min < clip.max);
    }
  });

  it("define metadatos clínicos completos para hueso sano y osteoporosis", () => {
    for (const key of ["normal", "osteoporotic"]) {
      const info = BONE_QUALITY_INFO[key];
      assert.ok(info.label.length > 3);
      assert.ok(info.cortexSummary.length > 15);
      assert.ok(info.screwHold.length > 15);
      assert.ok(info.voliaGuidance.length > 15);
      assert.ok(info.alert.length > 15);
    }
  });
});
