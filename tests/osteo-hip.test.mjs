import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { HIP_REGION } from "../lib/osteo-hip.ts";
import { gradeRegionQuiz, regionHecamCodes, validateRegion } from "../lib/osteo-region.ts";
import {
  HIP_HEAD_CENTER, HIP_IMPLANT,
  acetabularCupMesh, acetabulumDome, bipolarHeadMesh, buildHipPattern, hipProximalShaft, hipZoneAt, modularHeadMesh,
} from "../lib/osteo-hip-geometry.ts";

const items = JSON.parse(readFileSync(new URL("../public/data/hecam-2026.json", import.meta.url), "utf8")).items;
const byCode = new Map(items.map((i) => [i.c, i]));

function validMesh(m, label) {
  assert.ok(m.positions.length > 0 && m.positions.length % 3 === 0, label);
  assert.ok(m.indices.length > 0 && m.indices.length % 3 === 0, label);
  assert.ok(m.positions.every(Number.isFinite), `${label}: vértices finitos`);
  const n = m.positions.length / 3;
  assert.ok(m.indices.every((i) => Number.isInteger(i) && i >= 0 && i < n), `${label}: índices dentro de rango`);
}

test("la región artroplastia de cadera es coherente y valida sin errores", () => {
  assert.deepEqual(validateRegion(HIP_REGION), []);
  assert.equal(HIP_REGION.id, "hip");
});

test("los códigos HECAM de artroplastia de cadera existen y coinciden", () => {
  for (const code of regionHecamCodes(HIP_REGION)) assert.ok(byCode.has(code), `falta ${code}`);
  assert.match(byCode.get("09-0370").n, /bipolar/i);
  assert.match(byCode.get("09-0404").n, /cementada.*autobloqueante/i);
  assert.match(byCode.get("09-0756").n, /no cementada.*cer[aá]mica\/polietileno/i);
  assert.match(byCode.get("09-0757").n, /no cementada.*cer[aá]mica\/cer[aá]mica/i);
  assert.match(byCode.get("09-0755").n, /hibrida/i);
});

test("el acetábulo, las cabezas protésicas y los patrones 31B/OA generan mallas válidas", () => {
  validMesh(acetabulumDome(), "acetabulumDome");
  validMesh(hipProximalShaft(), "hipShaft");
  validMesh(bipolarHeadMesh(), "bipolarHead");
  validMesh(modularHeadMesh(), "modularHead");
  validMesh(acetabularCupMesh(), "acetabularCup");
  for (const id of ["none", "b1", "b2", "oa"]) {
    const model = buildHipPattern(id);
    assert.equal(model.id, id);
    assert.equal(model.pieces.length, 3);
    for (const p of model.pieces) validMesh(p.mesh, `${id}/${p.id}`);
  }
  assert.equal(HIP_IMPLANT.cupScrews.length, 2);
  assert.equal(hipZoneAt(HIP_HEAD_CENTER[0], HIP_HEAD_CENTER[1], HIP_HEAD_CENTER[2]), "hip-head");
  assert.equal(hipZoneAt(0, 1.0, 0), "hip-canal");
});

test("el quiz de cadera se califica bien", () => {
  assert.ok(HIP_REGION.quiz.length >= 10);
  const perfect = HIP_REGION.quiz.map((q) => q.answer);
  assert.deepEqual(gradeRegionQuiz(HIP_REGION, perfect), { correct: HIP_REGION.quiz.length, total: HIP_REGION.quiz.length, pct: 100 });
});
