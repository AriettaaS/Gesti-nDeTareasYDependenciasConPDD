# GestyProof

GestyProof es un demostrador académico de Proof-Driven Development (PDD). Su
interfaz web permite registrar tareas y dependencias, y rechaza una nueva
dependencia cuando introduce un ciclo directo o indirecto.

## Alcance del prototipo

- Interfaz web en español, sin backend ni servicios externos.
- Hasta 8 tareas en una sesión; el estado vive en memoria del navegador.
- Una dependencia `A -> B` significa que A requiere que B se complete primero.
- Verus verifica un modelo Rust de la regla; pruebas automatizadas comprueban
  los escenarios de la implementación JavaScript de la interfaz.
- El código JavaScript no queda formalmente verificado por Verus. Esa traducción
  es parte de la frontera de confianza y se reportará como tal.

## Estado

Demo web comprobada en navegador; Verus finalizó con 6 verificaciones y 0
errores, y las pruebas de JavaScript terminaron con 7 aprobadas y 0 fallidas.
El informe técnico está en preparación y todavía requiere los enlaces de
GitHub y del video.

## Ejecución

1. Inicia el servidor local desde la raíz del proyecto:

   ```powershell
   node serve.mjs
   ```

2. Abre `http://localhost:4173` en el navegador.
3. Ejecuta las pruebas de la lógica JavaScript:

   ```powershell
   npm test
   ```

4. Verifica el modelo formal con Verus. Define la ruta si `verus.exe` no está
   en `PATH`:

   ```powershell
   $env:VERUS_PATH = 'C:\ruta\a\verus.exe'
   .\scripts\verify.ps1
   ```

## Evidencia para el informe

La salida auténtica de Verus y de las pruebas está guardada en `docs\verus-output.txt`
y `docs\test-output.txt`. Ver el informe y el límite de confianza en
[`docs/informe.md`](docs/informe.md) y [`docs/formal-spec.md`](docs/formal-spec.md).
