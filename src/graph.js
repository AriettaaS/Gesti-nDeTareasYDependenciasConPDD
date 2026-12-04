export const MAX_TASKS = 8;

export function createGraph(taskCount) {
  if (!Number.isInteger(taskCount) || taskCount < 0 || taskCount > MAX_TASKS) {
    throw new RangeError(`El número de tareas debe estar entre 0 y ${MAX_TASKS}.`);
  }

  return Array.from({ length: taskCount }, () => new Set());
}

export function hasPath(graph, from, to) {
  assertTaskIndex(graph, from);
  assertTaskIndex(graph, to);

  const pending = [from];
  const visited = new Set([from]);

  while (pending.length > 0) {
    const current = pending.pop();
    if (current === to) {
      return true;
    }

    for (const next of graph[current]) {
      if (!visited.has(next)) {
        visited.add(next);
        pending.push(next);
      }
    }
  }

  return false;
}

export function addDependency(graph, task, prerequisite) {
  assertTaskIndex(graph, task);
  assertTaskIndex(graph, prerequisite);

  if (task === prerequisite) {
    return { accepted: false, reason: "self_dependency", graph };
  }

  if (graph[task].has(prerequisite)) {
    return { accepted: false, reason: "duplicate", graph };
  }

  if (hasPath(graph, prerequisite, task)) {
    return { accepted: false, reason: "cycle", graph };
  }

  const updated = graph.map((dependencies) => new Set(dependencies));
  updated[task].add(prerequisite);
  return { accepted: true, reason: "added", graph: updated };
}

function assertTaskIndex(graph, index) {
  if (!Array.isArray(graph) || !Number.isInteger(index) || index < 0 || index >= graph.length) {
    throw new RangeError("El identificador de tarea no pertenece al grafo.");
  }
}
