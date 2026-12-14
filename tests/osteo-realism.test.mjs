import assert from "node:assert/strict";
import test from "node:test";
import * as THREE from "three";
import { radiusWhole } from "../lib/osteo-geometry.ts";
import { clavicleWhole } from "../lib/osteo-clavicle-geometry.ts";
import {
  boneNoise3D, classifyBoneSurface, computeBoneUVs, heightToNormalRGBA, weldSmoothNormals,
} from "../components/osteo-textures.ts";

test("boneNoise3D es determinista, finito y acotado en [0, 1]", () => {
  for (const [x, y, z] of [[0, 0, 0], [1.2, 4.5, -0.7], [-2.1, 8.3, 1.4]]) {
    const a = boneNoise3D(x, y, z);
    const b = boneNoise3D(x, y, z);
    assert.equal(a, b);
    assert.ok(Number.isFinite(a) && a >= 0 && a <= 1, `valor fuera de rango: ${a}`);
  }
  assert.notEqual(boneNoise3D(0.1, 2.3, 0.4), boneNoise3D(2.7, 5.1, -1.2));
});

test("computeBoneUVs genera 2 coordenadas finitas por vértice en huesos verticales y horizontales", () => {
  for (const mesh of [radiusWhole(), clavicleWhole()]) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(mesh.positions, 3));
    g.setIndex(mesh.indices);
    g.computeVertexNormals();
    const norm = g.getAttribute("normal").array;
    const uvs = computeBoneUVs(mesh.positions, norm);
    assert.equal(uvs.length, (mesh.positions.length / 3) * 2);
    assert.ok(uvs.every(Number.isFinite));
    g.dispose();
  }
});

test("weldSmoothNormals suelda costuras longitudinales pero respeta aristas agudas de 90°", () => {
  const m = radiusWhole();
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(m.positions, 3));
  g.setIndex(m.indices);
  g.computeVertexNormals();
  const raw = g.getAttribute("normal").array;
  const welded = weldSmoothNormals(m.positions, raw);
  assert.equal(welded.length, raw.length);
  assert.ok(welded.every(Number.isFinite));

  // Dos vértices en la misma posición con normales compatibles (~25° de diferencia) deben quedar iguales.
  const a = 25 * Math.PI / 180;
  const samplePos = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  const sampleNorm = new Float32Array([
    1, 0, 0,
    Math.cos(a), 0, Math.sin(a),
    0, 1, 0, // arista a 90° respecto a las otras dos
  ]);
  const out = weldSmoothNormals(samplePos, sampleNorm);
  assert.ok(Math.abs(out[0] - out[3]) < 1e-6 && Math.abs(out[2] - out[5]) < 1e-6, "vértices compatibles soldados");
  assert.ok(Math.abs(out[7] - 1) < 1e-6 && Math.abs(out[6]) < 1e-6, "vértice a 90° preservado");
  g.dispose();
});

test("classifyBoneSurface distingue cartílago, esponjosa, metáfisis y cortical", () => {
  assert.equal(classifyBoneSurface("radius-articular", 0, -1), "cartilage");
  assert.equal(classifyBoneSurface("hip-head", 0.5, 0.5), "cartilage");
  assert.equal(classifyBoneSurface("tibia-shaft", 0, 0.99), "trabecular");
  assert.equal(classifyBoneSurface("clavicle-midshaft", -0.99, 0.05), "trabecular");
  assert.equal(classifyBoneSurface("femur-trochanter-greater", -0.7, 0.5), "metaphysis");
  assert.equal(classifyBoneSurface("radius-shaft", 0.8, 0.1), "cortex");
});

test("weldSmoothNormals genera normales unitarias suaves y soporta coordenadas grandes (> 100) sin colisiones", () => {
  const a = 20 * Math.PI / 180;
  const pos = [
    120.5, -140.25, 105.75,
    120.5, -140.25, 105.75,
    120.5, 140.25, 105.75, // distinto Y grande, no debe colisionar con los anteriores
  ];
  const norm = new Float32Array([
    1, 0, 0,
    Math.cos(a), 0, Math.sin(a),
    0, 0, 1,
  ]);
  const out = weldSmoothNormals(pos, norm);
  for (let i = 0; i < 3; i++) {
    const len = Math.hypot(out[i * 3], out[i * 3 + 1], out[i * 3 + 2]);
    assert.ok(Math.abs(len - 1) < 1e-5, `normal no unitaria en vértice ${i}: ${len}`);
  }
  assert.ok(Math.abs(out[0] - out[3]) < 1e-6 && Math.abs(out[2] - out[5]) < 1e-6, "costura con coord > 100 soldada");
  assert.ok(Math.abs(out[8] - 1) < 1e-6 && Math.abs(out[6]) < 1e-6, "vértice separado sin colisión de clave");
});

test("heightToNormalRGBA genera normales RGB planas y de pendiente válidas en espacio tangente", () => {
  const flat = new Uint8Array(4 * 4).fill(128);
  const flatRgba = heightToNormalRGBA(flat, 4, 2.2);
  assert.equal(flatRgba.length, 4 * 4 * 4);
  for (let i = 0; i < flatRgba.length; i += 4) {
    assert.equal(flatRgba[i], 128);
    assert.equal(flatRgba[i + 1], 128);
    assert.equal(flatRgba[i + 2], 255);
    assert.equal(flatRgba[i + 3], 255);
  }

  // Rampa ascendente hacia +X: el componente R debe inclinarse por debajo de 128 en el centro.
  const slope = new Uint8Array([
    40, 100, 160, 220,
    40, 100, 160, 220,
    40, 100, 160, 220,
    40, 100, 160, 220,
  ]);
  const slopeRgba = heightToNormalRGBA(slope, 4, 2.2);
  const centerIdx = (1 * 4 + 1) * 4;
  assert.ok(slopeRgba[centerIdx] < 128, `esperado R < 128 en pendiente +X, recibido ${slopeRgba[centerIdx]}`);
  assert.equal(slopeRgba[centerIdx + 1], 128);
  assert.equal(slopeRgba[centerIdx + 3], 255);
});
