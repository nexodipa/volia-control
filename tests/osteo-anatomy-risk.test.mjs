import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ATLAS_REGIONS } from "../lib/osteo-regions.ts";
import { ANATOMY_RISKS, risksForRegion, validateAnatomyRisks } from "../lib/osteo-anatomy-risk.ts";

describe("osteo-anatomy-risk", () => {
  it("cubre las 8 regiones anatómicas con estructuras válidas y coordenadas finitas", () => {
    const errors = validateAnatomyRisks(ANATOMY_RISKS, ATLAS_REGIONS);
    assert.deepEqual(errors, []);
  });

  it("risksForRegion devuelve 3 estructuras neurovasculares/tendinosas por región", () => {
    for (const reg of ATLAS_REGIONS) {
      const list = risksForRegion(reg.sceneId);
      assert.equal(list.length, 3, `${reg.sceneId} debe tener 3 estructuras`);
    }
  });
});
