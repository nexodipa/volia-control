import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { HAND_REGION } from "../lib/osteo-hand.ts";
import { gradeRegionQuiz, regionHecamCodes, validateRegion } from "../lib/osteo-region.ts";
import {
  KWIRES_HAND, MINIPLATE_STRAIGHT, MINIPLATE_T,
  buildHandFracture, dorsalCortexZ, handZoneAt, mc4Reference, mc5Whole, miniplateStraightMesh, miniplateTMesh,
  palmarCortexZ, phalanx5Whole,
} from "../lib/osteo-hand-geometry.ts";

const items = JSON.parse(readFileSync(new URL("../public/data/hecam-2026.json", import.meta.url), "utf8")).items;
const byCode = new Map(items.map((i) => [i.c, i]));

function validMesh(m, label) {
  assert.ok(m.positions.length > 0 && m.positions.length % 3 === 0, label);
  assert.ok(m.indices.length > 0 && m.indices.length % 3 === 0, label);
  assert.ok(m.positions.every(Number.isFinite), `${label}: vértices finitos`);
  const n = m.positions.length / 3;
  assert.ok(m.indices.every((i) => Number.isInteger(i) && i >= 0 && i < n), `${label}: índices dentro de rango`);
}

test("la región mano/miniplacas es coherente y valida sin errores", () => {
  assert.deepEqual(validateRegion(HAND_REGION), []);
  assert.equal(HAND_REGION.id, "hand");
});

test("los códigos HECAM de mano/miniplacas existen y coinciden con los implantes descritos", () => {
  for (const code of regionHecamCodes(HAND_REGION)) assert.ok(byCode.has(code), `falta ${code}`);
  assert.match(byCode.get("09-0469").n, /miniplacas.*1\.5\s*mm/i);
  assert.match(byCode.get("09-0470").n, /miniplacas.*2,0\s*mm/i);
  assert.match(byCode.get("09-0471").n, /miniplacas.*2\.7\s*mm/i);
  assert.match(byCode.get("09-0211").n, /Kirschner/i);
});

test("el 5.º metacarpiano, fracturas y miniplacas generan mallas válidas", () => {
  validMesh(mc5Whole(), "mc5");
  validMesh(phalanx5Whole(), "phalanx5");
  validMesh(mc4Reference(), "mc4");
  validMesh(miniplateTMesh(), "miniplateT");
  validMesh(miniplateStraightMesh(), "miniplateStraight");
  for (const id of ["none", "neck", "shaft", "base"]) {
    const model = buildHandFracture(id);
    assert.equal(model.id, id);
    for (const p of model.pieces) validMesh(p.mesh, `${id}/${p.id}`);
  }
  assert.equal(buildHandFracture("none").pieces.length, 2);
  assert.equal(buildHandFracture("neck").pieces.length, 3);
  assert.equal(buildHandFracture("shaft").pieces.length, 3);
  assert.equal(buildHandFracture("base").pieces.length, 3);
});

test("las referencias dorsales/palmares y zonas del metacarpiano son coherentes", () => {
  for (const y of [...MINIPLATE_T.shaftScrews, ...MINIPLATE_STRAIGHT.screws]) {
    assert.ok(dorsalCortexZ(y) > palmarCortexZ(y));
  }
  assert.equal(KWIRES_HAND.length, 2);
  assert.equal(handZoneAt(0, 2.4), "mc-head");
  assert.equal(handZoneAt(0, 1.6), "mc-neck");
  assert.equal(handZoneAt(0, 0.0), "mc-shaft");
  assert.equal(handZoneAt(0, -2.5), "mc-base");
  assert.equal(handZoneAt(0, 4.5), "phalanx-prox");
});

test("el quiz de mano se califica bien", () => {
  assert.ok(HAND_REGION.quiz.length >= 10);
  const perfect = HAND_REGION.quiz.map((q) => q.answer);
  assert.deepEqual(gradeRegionQuiz(HAND_REGION, perfect), { correct: HAND_REGION.quiz.length, total: HAND_REGION.quiz.length, pct: 100 });
});
