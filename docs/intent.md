# GestyProof: intención y alcance

## Problema

Al organizar un proyecto, una tarea puede depender de otra. Si las dependencias
forman un ciclo (por ejemplo, A requiere B y B requiere A), ninguna de las
tareas del ciclo puede completarse primero. El usuario necesita detectar y
evitar esa situación al registrar dependencias.

## Objetivo

Construir un demostrador pequeño que permita registrar tareas y dependencias,
muestre si la operación fue aceptada y mantenga el proyecto libre de ciclos.
La regla central de aceptación se formalizará y verificará con Verus.

## Reglas acordadas

1. `A -> B` significa «A depende de B»; B debe completarse antes que A.
2. No se permite que una tarea dependa de sí misma.
3. Tampoco se permite una dependencia que cierre un ciclo indirecto.
4. Si se rechaza una dependencia, el grafo queda sin cambios.
5. Si se acepta, se registra exactamente la dependencia solicitada.
6. La aplicación demostrativa admite como máximo 8 tareas por sesión.

## Decisiones de alcance

- Aplicación web estática en español, sin backend, cuentas ni base de datos.
- El estado vive solo durante la sesión; persistencia y colaboración quedan
  fuera de este examen.
- El límite de 8 tareas hace explícito el modelo finito del demostrador; no
  significa que el algoritmo general de producción esté certificado para
  grafos ilimitados.
- Verus verifica un modelo Rust de la regla central. La interfaz ejecuta una
  implementación equivalente en JavaScript y se valida con pruebas; no se
  afirmará que Verus verificó ese código JavaScript.

## Ciclo PDD que documentaremos

1. Acordar la intención en lenguaje natural.
2. Traducir las reglas a precondiciones y postcondiciones formales.
3. Implementar la lógica central y conectarla con la aplicación.
4. Ejecutar Verus y conservar su salida real.
5. Probar escenarios representativos y registrar sus resultados.
6. Revisar la diferencia entre lo probado formalmente y lo probado por
   ejecución; documentar límites y conclusiones.
