# Estado de proyecto — el-quinto-elemento

- Identidad: El Quinto Elemento — cancionero y acordes
- Fuente de verdad: este repositorio, sus commits, issues y recursos oficiales.
- Última instalación de reglas: 2026-10-16 (GITOP 2.0).
- Versión estable actual: POR VERIFICAR. No asumir que main equivale a producción.
- Funciones protegidas: POR INVENTARIAR con evidencia. No sobrescribir recursos aprobados.
- Incidencias: ver `.gitop/incidents.json`. No marcar como resueltas sin prueba.
- Próximo paso: auditoría de solo lectura; identificar problemas y pruebas existentes antes de modificar código.
- Despliegue autorizado: NO.

## Checkpoint QA — 2026-12-15

- Rama: `gitop/qa-recuperar-buscador-20261214`.
- Versión del repositorio: 82; versión efectiva de producción no verificada.
- Buscador: 8/8 escenarios simulados; cuatro enlaces alternativos.
- Conversor experimental: 13/13 casos sintéticos; no conectado al editor.
- Pruebas reproducibles: `node scripts/test-internet-search-resilience.cjs` y `node scripts/test-song-chord-converter-qa.mjs`.
- Bloqueos: MCP real, licencia de almacenamiento, integración y pruebas navegador/offline reales. El Worker preview bloquea actualmente todas las API.
- Estado EQE-SEARCH-001: PARTIAL. No se autoriza despliegue de producción. No modificar repertorio, D1 ni Service Worker.
