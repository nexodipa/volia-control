import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { CLAVICLE_REGION } from "../lib/osteo-clavicle.ts";
import { gradeRegionQuiz, regionHecamCodes, validateRegion } from "../lib/osteo-region.ts";
import {
  CLAVICLE_LATERAL_X, CLAVICLE_MEDIAL_X, LATERAL_PLATE, SHAFT_PLATE,
  acromionLandmark, buildClavicleFracture, clavicleBottomY, clavicleCenterZ, clavicleTopY, clavicleWhole,
  clavicleZoneAt, plateLateralMesh, plateShaftMesh,
} from "../lib/osteo-clavicle-geometry.ts";

const items = JSON.parse(readFileSync(new URL("../public/data/hecam-2026.json", import.meta.url), "utf8")).items;
const byCode = new Map(items.map((i) => [i.c, i]));

function validMesh(m, label) {
  assert.ok(m.positions.length > 0 && m.positions.length % 3 === 0, label);
  assert.ok(m.indices.length > 0 && m.indices.length % 3 === 0, label);
  assert.ok(m.positions.every(Number.isFinite), `${label}: vértices finitos`);
  const n = m.positions.length / 3;
  assert.ok(m.indices.every((i) => Number.isInteger(i) && i >= 0 && i < n), `${label}: índices dentro de rango`);
}

test("la región clavícula es coherente y valida sin errores", () => {
  assert.deepEqual(validateRegion(CLAVICLE_REGION), []);
  assert.equal(CLAVICLE_REGION.id, "clavicle");
});

test("los códigos HECAM de clavícula existen y coinciden con los implantes descritos", () => {
  for (const code of regionHecamCodes(CLAVICLE_REGION)) assert.ok(byCode.has(code), `falta ${code}`);
  assert.match(byCode.get("09-0499").n, /di[aá]fisis de clav[ií]cula/i);
  assert.match(byCode.get("09-0497").n, /tercio externo de clav[ií]cula/i);
  assert.match(byCode.get("09-0488").n, /acromioclavicular/i);
  assert.match(byCode.get("09-0272").n, /acromioclavicular/i);
});

test("la clavícula en S, fracturas 15.2A/15.2B/15.3A y placas generan mallas válidas", () => {
  validMesh(clavicleWhole(), "clavicleWhole");
  validMesh(acromionLandmark(), "acromionLandmark");
  validMesh(plateShaftMesh(), "plateShaftMesh");
  validMesh(plateLateralMesh(), "plateLateralMesh");
  for (const id of ["none", "m2a", "m2b", "lat3a"]) {
    const model = buildClavicleFracture(id);
    assert.equal(model.id, id);
    for (const p of model.pieces) validMesh(p.mesh, `${id}/${p.id}`);
  }
  assert.equal(buildClavicleFracture("none").pieces.length, 1);
  assert.equal(buildClavicleFracture("m2a").pieces.length, 2);
  assert.equal(buildClavicleFracture("m2b").pieces.length, 3);
  assert.equal(buildClavicleFracture("lat3a").pieces.length, 2);
});

test("la curvatura en S cambia de signo entre el tercio medial y el lateral y los tornillos caben en el hueso", () => {
  assert.ok(clavicleCenterZ(-3.2) > 0, "tercio medial convexo hacia adelante");
  assert.ok(clavicleCenterZ(3.2) < 0, "tercio lateral cóncavo hacia adelante");
  for (const x of [...SHAFT_PLATE.screws, ...LATERAL_PLATE.shaftScrews]) {
    assert.ok(x > CLAVICLE_MEDIAL_X && x < CLAVICLE_LATERAL_X);
    assert.ok(clavicleTopY(x) > clavicleBottomY(x));
  }
  assert.equal(clavicleZoneAt(-3, 0.2), "clavicle-medial");
  assert.equal(clavicleZoneAt(0, 0.2), "clavicle-midshaft");
  assert.equal(clavicleZoneAt(0, -0.5), "clavicle-subclavian");
  assert.equal(clavicleZoneAt(3.5, 0.2), "clavicle-lateral");
  assert.equal(clavicleZoneAt(5.2, 0), "clavicle-ac");
});

test("el quiz de clavícula se califica bien", () => {
  assert.ok(CLAVICLE_REGION.quiz.length >= 10);
  const perfect = CLAVICLE_REGION.quiz.map((q) => q.answer);
  assert.deepEqual(gradeRegionQuiz(CLAVICLE_REGION, perfect), { correct: CLAVICLE_REGION.quiz.length, total: CLAVICLE_REGION.quiz.length, pct: 100 });
});
