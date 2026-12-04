# Especificación formal de GestyProof

## Modelo

- El prototipo tiene un máximo de 8 tareas, identificadas por enteros de `0` a
  `7`.
- `edges[a][b] = true` significa que la tarea `a` depende de `b`.
- `path_spec(edges, origen, destino, combustible)` describe si existe un camino
  de longitud a lo sumo `combustible`; llegar al mismo nodo cuenta como camino
  de longitud cero.
- `add_dependency(edges, tarea, prerrequisito)` es la transición solicitada.

## Contrato de la transición

Con identificadores dentro del rango:

1. La dependencia se acepta exactamente cuando no estaba ya registrada y no
   existe un camino del prerrequisito a la tarea.
2. Si se acepta, el grafo resultante contiene la arista solicitada.
3. Si se rechaza, el grafo resultante es idéntico al inicial.
4. Una dependencia de una tarea consigo misma se rechaza porque el camino de
   longitud cero hace que `path_spec(tarea, tarea)` sea verdadero.

El combustible es 8 para un modelo con un máximo de 8 nodos. Un camino existente
entre dos nodos distintos puede reducirse a uno simple, con como máximo 7
aristas; por ello el límite cubre toda alcanzabilidad del modelo finito.

## Resultado formal y frontera de confianza

Verus verificará que la búsqueda ejecutable `has_path` corresponde a
`path_spec`, y que la transición `add_dependency` cumple el contrato anterior.
El modelo Rust está en [`proof/dependency.rs`](../proof/dependency.rs).

La interfaz web aplica la misma regla en JavaScript, en
[`src/graph.js`](../src/graph.js). Como Verus verifica el modelo Rust y no el
código JavaScript, la traducción y su conexión con la interfaz quedan dentro de
la frontera de confianza. Se comprobarán mediante pruebas automatizadas y una
demostración en navegador, pero esas evidencias no equivalen a una prueba
formal del JavaScript.

El límite de combustible es 8 para un grafo de hasta 8 nodos. Cualquier camino
entre dos nodos distintos, si existe, tiene una versión simple de longitud como
máximo 7; por tanto, el modelo acotado cubre todas las alcanzabilidades
necesarias para decidir si la arista nueva cerraría un ciclo.

## Evidencia ejecutada

Comando del verificador: `.\scripts\verify.ps1`

```text
verification results:: 6 verified, 0 errors
```

Salida conservada en [`verus-output.txt`](verus-output.txt). Las pruebas
empíricas de JavaScript terminaron con 7 aprobadas y 0 fallidas; la salida
completa está en [`test-output.txt`](test-output.txt).
