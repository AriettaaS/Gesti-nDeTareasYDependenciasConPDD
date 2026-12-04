import { addDependency, createGraph, MAX_TASKS } from "./graph.js";

const taskForm = document.querySelector("#task-form");
const taskNameInput = document.querySelector("#task-name");
const taskMessage = document.querySelector("#task-message");
const dependencyForm = document.querySelector("#dependency-form");
const dependencyMessage = document.querySelector("#dependency-message");
const dependentSelect = document.querySelector("#dependent-task");
const prerequisiteSelect = document.querySelector("#prerequisite-task");
const taskList = document.querySelector("#task-list");
const dependencyList = document.querySelector("#dependency-list");
const taskCount = document.querySelector("#task-count");
const dependencyCount = document.querySelector("#dependency-count");
const addTaskButton = document.querySelector("#add-task-button");
const addDependencyButton = document.querySelector("#add-dependency-button");

let state = createState();

function createState() {
  return {
    tasks: [],
    graph: createGraph(0),
  };
}

function loadDemo() {
  const tasks = ["Planear", "Investigar", "Redactar"];
  let graph = createGraph(tasks.length);
  graph = addDependency(graph, 1, 0).graph;
  graph = addDependency(graph, 2, 1).graph;
  state = { tasks, graph };
  setMessage(
    taskMessage,
    "Escenario cargado: Investigar requiere Planear; Redactar requiere Investigar.",
    "success",
  );
  setMessage(dependencyMessage, "", "");
  render();
}

function render() {
  renderTaskCards();
  renderTaskOptions();
  renderDependencies();

  taskCount.textContent = `${state.tasks.length} / ${MAX_TASKS} tareas`;
  dependencyCount.textContent = String(
    state.graph.reduce((sum, dependencies) => sum + dependencies.size, 0),
  );
  addTaskButton.disabled = state.tasks.length >= MAX_TASKS;
  addDependencyButton.disabled = state.tasks.length < 2;
}

function renderTaskCards() {
  taskList.replaceChildren();

  if (state.tasks.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Añade tareas o carga el escenario de demostración.";
    taskList.append(empty);
    return;
  }

  state.tasks.forEach((name, index) => {
    const card = document.createElement("div");
    card.className = "task-card";

    const number = document.createElement("span");
    number.className = "task-index";
    number.textContent = String(index + 1).padStart(2, "0");

    const label = document.createElement("span");
    label.className = "task-name";
    label.textContent = name;

    card.append(number, label);
    taskList.append(card);
  });
}

function renderTaskOptions() {
  for (const select of [dependentSelect, prerequisiteSelect]) {
    const previousValue = select.value;
    select.replaceChildren();

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Selecciona tarea";
    placeholder.disabled = true;
    placeholder.selected = true;
    select.append(placeholder);

    for (const [index, name] of state.tasks.entries()) {
      const option = document.createElement("option");
      option.value = String(index);
      option.textContent = name;
      select.append(option);
    }

    if (state.tasks.some((_, index) => String(index) === previousValue)) {
      select.value = previousValue;
    }
  }
}

function renderDependencies() {
  dependencyList.replaceChildren();
  let count = 0;

  state.graph.forEach((dependencies, task) => {
    for (const prerequisite of dependencies) {
      const item = document.createElement("li");
      const dependentName = document.createElement("span");
      dependentName.textContent = state.tasks[task];
      const arrow = document.createElement("span");
      arrow.className = "edge-arrow";
      arrow.textContent = "→";
      const prerequisiteName = document.createElement("span");
      prerequisiteName.textContent = state.tasks[prerequisite];
      item.append(dependentName, arrow, prerequisiteName);
      dependencyList.append(item);
      count += 1;
    }
  });

  if (count === 0) {
    const empty = document.createElement("li");
    empty.textContent = "Todavía no hay dependencias.";
    dependencyList.append(empty);
  }
}

function setMessage(element, text, tone) {
  element.textContent = text;
  element.className = `form-message${tone ? ` ${tone}` : ""}`;
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = taskNameInput.value.trim();

  if (!name) {
    setMessage(taskMessage, "Escribe un nombre de tarea.", "error");
    return;
  }

  if (state.tasks.length >= MAX_TASKS) {
    setMessage(taskMessage, `El límite es de ${MAX_TASKS} tareas por sesión.`, "error");
    return;
  }

  if (state.tasks.some((task) => task.toLocaleLowerCase() === name.toLocaleLowerCase())) {
    setMessage(taskMessage, "Ya existe una tarea con ese nombre.", "error");
    return;
  }

  state = {
    tasks: [...state.tasks, name],
    graph: createGraph(state.tasks.length + 1).map((dependencies, index) => {
      for (const existing of state.graph[index] ?? []) {
        dependencies.add(existing);
      }
      return dependencies;
    }),
  };
  taskForm.reset();
  setMessage(taskMessage, `Tarea «${name}» añadida.`, "success");
  render();
});

dependencyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const task = Number(dependentSelect.value);
  const prerequisite = Number(prerequisiteSelect.value);
  const result = addDependency(state.graph, task, prerequisite);

  if (!result.accepted) {
    const messages = {
      self_dependency: "Una tarea no puede depender de sí misma.",
      duplicate: "Esa dependencia ya está registrada.",
      cycle: `Rechazada: ${state.tasks[prerequisite]} ya depende, directa o indirectamente, de ${state.tasks[task]}.`,
    };
    setMessage(dependencyMessage, messages[result.reason], "error");
    return;
  }

  state = { ...state, graph: result.graph };
  setMessage(
    dependencyMessage,
    `Aceptada: ${state.tasks[task]} requiere primero a ${state.tasks[prerequisite]}.`,
    "success",
  );
  render();
});

document.querySelector("#load-demo-button").addEventListener("click", loadDemo);
document.querySelector("#clear-button").addEventListener("click", () => {
  state = createState();
  setMessage(taskMessage, "Proyecto limpio. Puedes añadir hasta 8 tareas.", "");
  setMessage(dependencyMessage, "", "");
  render();
});

loadDemo();
