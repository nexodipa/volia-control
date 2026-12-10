import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { ATLAS_REGIONS } from "../lib/osteo-regions.ts";
import { OSTEO_LABS, labsForRegion, validateLabs } from "../lib/osteo-labs.ts";
import { DIAMETER_GUIDE, PLATE_FUNCTIONS, SCREW_TYPES, STABILITY_CONCEPTS, TRAINING_FLASHCARDS } from "../lib/osteo-principles.ts";
import { VOLIA_PORTFOLIO_LINES } from "../lib/volia-portfolio-guide.ts";

const items = JSON.parse(readFileSync(new URL("../public/data/hecam-2026.json", import.meta.url), "utf8")).items;
const byCode = new Map(items.map((i) => [i.c, i]));

test("todos los casos clínicos del simulador son coherentes con las 8 regiones y códigos HECAM reales", () => {
  assert.equal(OSTEO_LABS.length, 16);
  assert.deepEqual(validateLabs(OSTEO_LABS, ATLAS_REGIONS), []);
  for (const r of ATLAS_REGIONS) {
    assert.equal(labsForRegion(r.id).length, 2, `debe haber 2 casos en ${r.id}`);
  }
  for (const lab of OSTEO_LABS) {
    assert.ok(byCode.has(lab.voliaLink.hecamCode), `código HECAM faltante ${lab.voliaLink.hecamCode}`);
    assert.ok(lab.step2ReductionTarget.minPct >= 75 && lab.step2ReductionTarget.minPct <= 100);
  }
});

test("los principios AO, la guía de diámetros Volia y las flashcards están completos", () => {
  assert.equal(STABILITY_CONCEPTS.length, 2);
  assert.equal(PLATE_FUNCTIONS.length, 4);
  assert.ok(SCREW_TYPES.length >= 5);
  assert.ok(DIAMETER_GUIDE.length >= 6);
  for (const row of DIAMETER_GUIDE) {
    assert.ok(row.diameter && row.drillBit && row.anatomy && row.typicalPlates && row.compatibilityRule);
  }
  assert.ok(TRAINING_FLASHCARDS.length >= 12);
  for (const fc of TRAINING_FLASHCARDS) {
    assert.ok(fc.id && fc.tag && fc.q && fc.a);
  }
});

test("la guía del portafolio Volia cubre las 6 líneas con imágenes existentes y sin precios", () => {
  assert.equal(VOLIA_PORTFOLIO_LINES.length, 6);
  const raw = JSON.stringify(VOLIA_PORTFOLIO_LINES);
  assert.doesNotMatch(raw, /"\s*(pur|pua|prt|cost|precio)\s*"/i);
  for (const line of VOLIA_PORTFOLIO_LINES) {
    assert.ok(line.title && line.description && line.highlights.length >= 2);
    assert.ok(line.systemsSample.length >= 3, `${line.id}: sistemas vacíos`);
    assert.ok(line.surgeonChecklist.length >= 3, `${line.id}: checklist vacío`);
    assert.match(line.image, /^\/atlas\/[a-z0-9-]+\.webp$/);
    const diskPath = new URL(`../public${line.image}`, import.meta.url);
    assert.ok(readFileSync(diskPath).byteLength > 1024, `imagen faltante o vacía: ${line.image}`);
  }
});
