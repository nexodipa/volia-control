import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { ANKLE_REGION } from "../lib/osteo-ankle.ts";
import { gradeRegionQuiz, regionHecamCodes, validateRegion } from "../lib/osteo-region.ts";
import {
  FIBULA_PLATE, THIRD_TUBULAR,
  ankleFibulaZoneAt, ankleTibiaZoneAt, buildAnkleFracture, fibulaDistalWhole, fibulaLateralX, fibulaMedialX,
  plateFibulaMesh, plateThirdTubularMesh, talusBody, tibiaDistalWhole,
} from "../lib/osteo-ankle-geometry.ts";

const items = JSON.parse(readFileSync(new URL("../public/data/hecam-2026.json", import.meta.url), "utf8")).items;
const byCode = new Map(items.map((i) => [i.c, i]));

function validMesh(m, label) {
  assert.ok(m.positions.length > 0 && m.positions.length % 3 === 0, label);
  assert.ok(m.indices.length > 0 && m.indices.length % 3 === 0, label);
  assert.ok(m.positions.every(Number.isFinite), `${label}: vértices finitos`);
  const n = m.positions.length / 3;
  assert.ok(m.indices.every((i) => Number.isInteger(i) && i >= 0 && i < n), `${label}: índices dentro de rango`);
}

test("la región tobillo es coherente y valida sin errores", () => {
  assert.deepEqual(validateRegion(ANKLE_REGION), []);
  assert.equal(ANKLE_REGION.id, "ankle");
});

test("los códigos HECAM de tobillo existen y coinciden con los implantes descritos", () => {
  for (const code of regionHecamCodes(ANKLE_REGION)) assert.ok(byCode.has(code), `falta ${code}`);
  assert.match(byCode.get("09-0710").n, /peron[eé] distal/i);
  assert.match(byCode.get("09-0338").n, /peron[eé] distal/i);
  assert.match(byCode.get("09-0365").n, /tercio de ca[ñn]a/i);
  assert.match(byCode.get("09-0333").n, /tobillo/i);
  assert.match(byCode.get("09-0752").n, /tibia distal/i);
  assert.match(byCode.get("09-0778").n, /sindesmosis/i);
});

test("el tobillo, fracturas 44A1/44B2/44C1 y placas generan mallas válidas", () => {
  validMesh(tibiaDistalWhole(), "tibiaDistal");
  validMesh(fibulaDistalWhole(), "fibulaDistal");
  validMesh(talusBody(), "talus");
  validMesh(plateFibulaMesh(), "plateFibula");
  validMesh(plateThirdTubularMesh(), "plateThirdTubular");
  for (const id of ["none", "a1", "b2", "c1"]) {
    const model = buildAnkleFracture(id);
    assert.equal(model.id, id);
    for (const p of model.pieces) validMesh(p.mesh, `${id}/${p.id}`);
  }
  assert.equal(buildAnkleFracture("none").pieces.length, 3);
  assert.equal(buildAnkleFracture("a1").pieces.length, 4);
  assert.equal(buildAnkleFracture("b2").pieces.length, 5);
  assert.equal(buildAnkleFracture("c1").pieces.length, 4);
});

test("las referencias laterales del peroné y zonas del tobillo son coherentes", () => {
  for (const y of FIBULA_PLATE.proximalScrews) assert.ok(fibulaLateralX(y) > fibulaMedialX(y));
  assert.ok(THIRD_TUBULAR.syndesmosisScrew.from[0] > THIRD_TUBULAR.syndesmosisScrew.to[0]);
  assert.equal(ankleFibulaZoneAt(1.7, 0.0), "ankle-lateral-malleolus");
  assert.equal(ankleFibulaZoneAt(1.7, 1.5), "ankle-syndesmosis");
  assert.equal(ankleFibulaZoneAt(1.7, 5.0), "ankle-fibula-shaft");
  assert.equal(ankleTibiaZoneAt(-1.5, -0.2), "ankle-medial-malleolus");
  assert.equal(ankleTibiaZoneAt(-0.3, 1.0), "ankle-plafond");
});

test("el quiz de tobillo se califica bien", () => {
  assert.ok(ANKLE_REGION.quiz.length >= 10);
  const perfect = ANKLE_REGION.quiz.map((q) => q.answer);
  assert.deepEqual(gradeRegionQuiz(ANKLE_REGION, perfect), { correct: ANKLE_REGION.quiz.length, total: ANKLE_REGION.quiz.length, pct: 100 });
});
