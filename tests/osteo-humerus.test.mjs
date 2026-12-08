import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { HUMERUS_REGION } from "../lib/osteo-humerus.ts";
import { gradeRegionQuiz, regionHecamCodes, validateRegion } from "../lib/osteo-region.ts";
import {
  HUMERUS_HEAD, HUMERUS_TOP, NAIL, PLATE,
  buildHumerusFracture, headScrewEnds, humerusWhole, humerusZoneAt, lateralCortexX, medialCortexX, plateMesh, plateOuterX,
} from "../lib/osteo-humerus-geometry.ts";

const items = JSON.parse(readFileSync(new URL("../public/data/hecam-2026.json", import.meta.url), "utf8")).items;
const byCode = new Map(items.map((i) => [i.c, i]));

function validMesh(m, label) {
  assert.ok(m.positions.length > 0 && m.positions.length % 3 === 0, label);
  assert.ok(m.indices.length > 0 && m.indices.length % 3 === 0, label);
  assert.ok(m.positions.every(Number.isFinite), `${label}: vértices finitos`);
  const n = m.positions.length / 3;
  assert.ok(m.indices.every((i) => Number.isInteger(i) && i >= 0 && i < n), `${label}: índices dentro de rango`);
}

test("la región húmero proximal es coherente y valida sin errores", () => {
  assert.deepEqual(validateRegion(HUMERUS_REGION), []);
  assert.equal(HUMERUS_REGION.id, "humerus");
});

test("los códigos HECAM de húmero existen y coinciden con los implantes descritos", () => {
  for (const code of regionHecamCodes(HUMERUS_REGION)) assert.ok(byCode.has(code), `falta ${code}`);
  assert.match(byCode.get("09-0704").n, /h[uú]mero proximal/i);
  assert.match(byCode.get("09-0334").n, /h[uú]mero proximal/i);
  assert.match(byCode.get("09-0204").n, /clavo.*h[uú]mero/i);
  assert.match(byCode.get("09-0202").n, /clavo.*h[uú]mero/i);
  assert.match(byCode.get("09-0624").n, /fijador.*h[uú]mero/i);
});

test("el húmero proximal, sus fracturas 11A2/11B1/11C1 y la placa PHILOS generan mallas válidas", () => {
  validMesh(humerusWhole(), "humerusWhole");
  validMesh(plateMesh(), "humerusPlate");
  for (const id of ["none", "a2", "b1", "c1"]) {
    const model = buildHumerusFracture(id);
    assert.equal(model.id, id);
    for (const p of model.pieces) validMesh(p.mesh, `${id}/${p.id}`);
  }
  assert.equal(buildHumerusFracture("none").pieces.length, 1);
  assert.equal(buildHumerusFracture("a2").pieces.length, 2);
  assert.equal(buildHumerusFracture("b1").pieces.length, 3);
  assert.equal(buildHumerusFracture("c1").pieces.length, 4);
});

test("la placa lateral respeta el margen bajo el vértice del troquíter y sus tornillos quedan dentro de la cabeza", () => {
  assert.ok(PLATE.y[1] < HUMERUS_TOP, "la placa queda distal al vértice del troquíter");
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const s of [...PLATE.headScrews, PLATE.calcarScrew]) {
    const e = headScrewEnds(s);
    assert.ok(dist(e.to, HUMERUS_HEAD.center) < HUMERUS_HEAD.radius + 0.1, `tornillo y=${s.y} dentro de la cabeza`);
    assert.ok(e.from[0] <= plateOuterX(s.y));
  }
  for (const y of PLATE.shaftScrews) {
    assert.ok(lateralCortexX(y) < medialCortexX(y));
  }
  assert.ok(NAIL.distalLock.y < 0);
  assert.equal(humerusZoneAt(HUMERUS_HEAD.center[0], HUMERUS_HEAD.center[1], HUMERUS_HEAD.center[2]), "humerus-head");
});

test("el quiz de húmero se califica bien y sus respuestas están distribuidas", () => {
  assert.ok(HUMERUS_REGION.quiz.length >= 10);
  const perfect = HUMERUS_REGION.quiz.map((q) => q.answer);
  assert.deepEqual(gradeRegionQuiz(HUMERUS_REGION, perfect), { correct: HUMERUS_REGION.quiz.length, total: HUMERUS_REGION.quiz.length, pct: 100 });
  assert.ok(new Set(HUMERUS_REGION.quiz.map((q) => q.answer)).size >= 2);
});
