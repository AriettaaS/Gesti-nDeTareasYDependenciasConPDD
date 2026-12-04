# Guion sugerido para el video (2:50)

Graba la pantalla y la voz; no excedas los 3 minutos. Ajusta el guion a tu forma
de hablar y usa los resultados reales de tu equipo.

## 0:00–0:20 · Problema

“GestyProof gestiona dependencias entre tareas. Si una tarea depende directa o
indirectamente de sí misma, el proyecto queda bloqueado. La aplicación evita
registrar esa dependencia circular.”

## 0:20–1:10 · Aplicación

1. Muestra Planear, Investigar y Redactar.
2. Señala que Investigar requiere Planear y Redactar requiere Investigar.
3. Selecciona que Planear requiere Redactar y pulsa **Registrar dependencia**.
4. Muestra el rechazo y que las dos dependencias iniciales permanecen.

Di: “La nueva relación cerraría un ciclo indirecto, por eso se rechaza y el
estado queda igual.”

## 1:10–2:20 · Contrato y prueba formal

1. Muestra `proof/dependency.rs`, especialmente `path_spec`, `has_path` y el
   contrato de `add_dependency`.
2. Abre `docs/verus-output.txt` o ejecuta Verus en la terminal.
3. Explica: “Verus comprueba que la búsqueda coincide con la especificación y
   que la transición acepta exactamente cuando no existe la arista ni un camino
   que forme el ciclo. También comprueba que el rechazo conserva el grafo.”

Aclara en una frase: “El modelo probado está en Rust; la implementación web en
JavaScript se valida con pruebas empíricas.”

## 2:20–2:50 · Resultado y cierre

Muestra `npm test` y di: “Las siete pruebas pasaron. La demostración formal
terminó con seis verificaciones y cero errores. El código y el informe están en
los enlaces de entrega.”
