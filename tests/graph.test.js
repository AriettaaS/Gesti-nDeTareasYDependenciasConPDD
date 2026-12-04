import assert from "node:assert/strict";
import test from "node:test";
import { addDependency, createGraph, hasPath, MAX_TASKS } from "../src/graph.js";

test("acepta una dependencia válida y no modifica el grafo original", () => {
  const graph = createGraph(3);
  const result = addDependency(graph, 1, 0);

  assert.equal(result.accepted, true);
  assert.equal(result.reason, "added");
  assert.equal(result.graph[1].has(0), true);
  assert.equal(graph[1].has(0), false);
});

test("rechaza un ciclo indirecto y conserva el grafo anterior", () => {
  const first = addDependency(createGraph(3), 1, 0);
  const second = addDependency(first.graph, 2, 1);
  const before = second.graph.map((dependencies) => [...dependencies]);
  const result = addDependency(second.graph, 0, 2);

  assert.equal(result.accepted, false);
  assert.equal(result.reason, "cycle");
  assert.deepEqual(result.graph.map((dependencies) => [...dependencies]), before);
});

test("rechaza un ciclo directo de dos tareas y conserva el grafo", () => {
  const first = addDependency(createGraph(2), 1, 0);
  const result = addDependency(first.graph, 0, 1);

  assert.equal(result.accepted, false);
  assert.equal(result.reason, "cycle");
  assert.equal(result.graph, first.graph);
});

test("rechaza una dependencia de una tarea consigo misma", () => {
  const graph = createGraph(1);
  const result = addDependency(graph, 0, 0);

  assert.equal(result.accepted, false);
  assert.equal(result.reason, "self_dependency");
  assert.equal(result.graph, graph);
});

test("rechaza duplicados sin cambiar el estado", () => {
  const first = addDependency(createGraph(2), 1, 0);
  const result = addDependency(first.graph, 1, 0);

  assert.equal(result.accepted, false);
  assert.equal(result.reason, "duplicate");
  assert.equal(result.graph, first.graph);
});

test("la búsqueda encuentra caminos transitivos y termina con ciclos existentes", () => {
  const graph = createGraph(4);
  graph[0].add(1);
  graph[1].add(2);
  graph[2].add(1);

  assert.equal(hasPath(graph, 0, 2), true);
  assert.equal(hasPath(graph, 3, 0), false);
});

test("el límite es ocho tareas y los identificadores inválidos se informan", () => {
  assert.equal(createGraph(MAX_TASKS).length, 8);
  assert.throws(() => createGraph(MAX_TASKS + 1), RangeError);
  assert.throws(() => addDependency(createGraph(2), 2, 0), RangeError);
});
