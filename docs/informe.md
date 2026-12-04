# Informe técnico: GestyProof

**Curso:** Tópicos Avanzados en Ingeniería de Software (TAIS)  
**Universidad:** Universidad Nacional de San Agustín (UNSA)  
**Periodo:** 2026-B  
**Estudiante:** [Escribe tu nombre]  
**Fecha:** 4 de diciembre de 2026

## Enlaces de entrega

- **Repositorio GitHub:** https://github.com/AriettaaS/Gesti-nDeTareasYDependenciasConPDD
- **Video demostrativo (máximo 3 minutos):** [Pegar aquí el enlace de Meet/Drive]

## 1. Introducción y objetivo

En un proyecto, algunas tareas no pueden comenzar hasta que otras terminen.
Una dependencia circular deja a las tareas implicadas esperando entre sí y
puede impedir completar el proyecto. El objetivo de GestyProof es registrar
tareas y sus dependencias, rechazar dependencias que creen ciclos y mantener
sin cambios el estado del proyecto cuando una operación se rechaza.

La regla central se trabajó con el enfoque Proof-Driven Development (PDD):
primero se registró la intención, luego se formuló un contrato verificable, se
implementó el modelo formal y finalmente se ejecutaron el verificador y pruebas
empíricas.

## 2. Caso de estudio y alcance

GestyProof es una aplicación web local en español. Una dependencia `A -> B`
significa que A necesita que B se complete primero. El escenario inicial
contiene:

- Investigar depende de Planear.
- Redactar depende de Investigar.
- Por tanto, intentar que Planear dependa de Redactar cerraría el ciclo
  Planear → Redactar → Investigar → Planear y debe rechazarse.

El demostrador admite hasta 8 tareas por sesión. Los datos se mantienen en
memoria; no se implementaron persistencia, cuentas ni colaboración, porque no
son necesarios para estudiar la regla elegida.

## 3. Proceso metodológico: aplicación de PDD

### 3.1 Intención antes del código

Se acordaron estas reglas en lenguaje natural:

1. No se permite que una tarea dependa de sí misma.
2. No se permite una dependencia si ya existe un camino desde el prerrequisito
   hasta la tarea que la solicita; esa nueva arista cerraría un ciclo.
3. No se permite registrar por segunda vez la misma dependencia.
4. Al aceptar, se agrega exactamente la arista solicitada.
5. Al rechazar, el grafo se conserva sin cambios.

La intención y las decisiones de alcance están registradas en
[`intent.md`](intent.md).

### 3.2 Especificación formal

El grafo se representa en el modelo Rust mediante una matriz de adyacencia de
8 × 8. `edges[a][b]` significa que A depende de B. `path_spec` define la
alcanzabilidad con un máximo de 8 pasos; un camino de longitud cero permite
rechazar la dependencia de una tarea consigo misma.

El contrato verificado de `add_dependency` establece que, con identificadores
válidos, la operación se acepta exactamente cuando la arista no existe y no
hay camino del prerrequisito a la tarea. Si se acepta, la arista aparece en el
resultado. Si se rechaza, la matriz resultante es igual a la matriz inicial.

Con ocho nodos, cualquier camino entre nodos distintos puede reducirse a uno
simple de hasta siete aristas. Por ello, el límite de búsqueda cubre la
alcanzabilidad necesaria dentro del modelo acotado.

### 3.3 Implementación y frontera de confianza

La interfaz y la lógica que ejecuta el navegador están implementadas en
JavaScript. El contrato y la búsqueda correspondiente se modelaron en Rust y
se verificaron con Verus en [`proof/dependency.rs`](../proof/dependency.rs).
La implementación JavaScript está en [`graph.js`](../src/graph.js), y los
escenarios se prueban con Node.js.

**Límite importante:** Verus verifica el modelo Rust; no verifica
automáticamente el código JavaScript ni una conexión entre ambos lenguajes. La
traducción de la regla a JavaScript queda dentro de la frontera de confianza y
se respalda con pruebas empíricas, no con la misma demostración formal. No se
afirma haber ejecutado PDD Kit dentro de Chopin: se aplicó el flujo de PDD del
material del curso y se usó Verus directamente para obtener una prueba
reproducible.

El prototipo se elaboró con asistencia de un agente de código. Este informe
registra el alcance, el contrato, las salidas reales y los límites para que el
proceso pueda revisarse y reproducirse; antes de exponerlo, el estudiante debe
comprender y poder explicar cada propiedad que presenta.

### 3.4 Herramientas y reproducción

- Verus `0.2026.11.29.f823b28`, sobre la toolchain Rust requerida por esa
  versión.
- Node.js, usando el ejecutor de pruebas integrado `node --test`.
- Navegador web para la comprobación manual de la interfaz.

Desde la raíz del proyecto:

```powershell
node serve.mjs
npm test
$env:VERUS_PATH = 'C:\ruta\a\verus.exe'
.\scripts\verify.ps1
```

La primera orden sirve la aplicación en `http://localhost:4173`. Las dos
últimas ejecuciones son independientes: la prueba de Node es evidencia
empírica; la ejecución de Verus es la demostración formal del modelo Rust.

## 4. Resultados

### 4.1 Verificación formal

La salida real guardada en [`verus-output.txt`](verus-output.txt) termina con:

```text
verification results:: 6 verified, 0 errors
```

La propiedad relevante no es solo el resultado de un ejemplo: Verus verifica
que `has_path` cumple la especificación de caminos acotados y que
`add_dependency` satisface sus postcondiciones para toda entrada que cumple
sus precondiciones. En particular, el contrato cubre la decisión de aceptación,
la presencia de la arista aceptada y la conservación del grafo al rechazar.
La salida no demuestra por sí misma la implementación JavaScript; ese límite
se describe en la sección 3.3.

### 4.2 Pruebas empíricas

La salida real de `npm test` se guarda en [`test-output.txt`](test-output.txt).
Resultado: **7 pruebas aprobadas, 0 fallidas**. Los casos cubren:

- aceptación de una dependencia válida y no mutación del grafo original;
- rechazo de ciclos directos e indirectos, conservando el estado;
- rechazo de dependencia propia y de dependencias duplicadas;
- búsqueda transitiva incluso cuando el grafo de prueba ya contiene un ciclo;
- límite de ocho tareas y manejo explícito de identificadores fuera de rango.

En la interfaz se observó el escenario previsto: se aceptan Investigar → Planear
y Redactar → Investigar; el intento Planear → Redactar se rechaza con el mensaje
“Redactar ya depende, directa o indirectamente, de Planear”, y el conteo de
dependencias permanece igual. También se añadió Publicar → Redactar y se
comprobó el rechazo del ciclo más largo.

### 4.3 Capturas que se deben insertar

Antes de entregar, reemplaza estos espacios con capturas propias tomadas en tu
equipo; evita recortar la fecha/hora del verificador o alterar sus resultados.

1. **Figura 1.** Interfaz inicial con las tres tareas y las dos dependencias
   aceptadas.
2. **Figura 2.** Intento de dependencia circular indirecta rechazado, con las
   dos dependencias originales aún visibles.
3. **Figura 3.** Salida completa de Verus mostrando `6 verified, 0 errors`.
4. **Figura 4.** Salida de `npm test` mostrando `7 pass` y `0 fail`.
5. **Figura 5 (opcional).** Contrato de `add_dependency` en el editor, junto
   con `path_spec` y la función `has_path`.

## 5. Conclusiones

GestyProof muestra cómo pasar de una regla escrita en lenguaje natural a un
contrato formal y verificar el modelo de la transición con Verus. La prueba
formal ofrece una garantía para las propiedades expresadas sobre el modelo
Rust; las pruebas empíricas aportan evidencia de la implementación JavaScript y
de la interacción en el navegador. Mantener explícita esta separación evita
presentar pruebas de ejemplos como si fueran una demostración formal de toda
la aplicación.

El alcance es deliberadamente pequeño: ocho tareas, estado temporal y una
interfaz sin backend. La principal limitación metodológica es que el navegador
no ejecuta directamente el código Rust verificado; integrar ambos lenguajes o
verificar también la implementación de producción sería un siguiente paso.

## 6. Referencias

1. Microsoft Research. (2026, 5 de noviembre). *Formally verifying
   agent-written full-stack web apps with PDD Kit*.
   https://www.microsoft.com/en-us/research/blog/formally-verifying-agent-written-full-stack-web-apps-with-pdd-kit/
2. Verus. *Getting started on the command line*.
   https://verus-lang.github.io/verus/guide/getting_started_cmd_line.html
3. Verus. *Installation instructions*.
   https://github.com/verus-lang/verus/blob/main/INSTALL.md
