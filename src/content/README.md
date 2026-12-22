# Content Collections — Astro 5 Content Layer

Este directorio almacena las fuentes de contenido configuradas en `src/content.config.ts` mediante `glob()` loaders de Astro 5.

## Estructura

```text
src/
├── content.config.ts       # Loaders glob(), esquemas Zod y tipos TS exportados
└── content/
    ├── cv/                 # Datos del CV (JSON) -> ids: 'en', 'es'
    │   ├── en.json
    │   └── es.json
    ├── summary/            # Bio / Sobre mí (Markdown) -> ids: 'en', 'es'
    │   ├── en.md
    │   └── es.md
    ├── works/              # Experiencia laboral (Markdown) -> ids: 'en/*', 'es/*'
    │   ├── en/*.md
    │   └── es/*.md
    └── projects/           # Proyectos (Markdown) -> ids: 'en/*', 'es/*'
        ├── en/*.md
        └── es/*.md
```

## Colecciones

### 1. `cv` (`glob({ pattern: '*.json', base: './src/content/cv' })`)
- Contiene `basics` (incluyendo `image` validada con el helper `image()` apuntando a `../../assets/me.webp`), `education`, `certificates`, `skills` y `softskills`.
- Fechas en JSON: strings `"YYYY-MM-DD"` (`z.string().date()`).

### 2. `summary` (`glob({ pattern: '*.md', base: './src/content/summary' })`)
- Sin frontmatter requerido (`z.object({})`); el cuerpo Markdown se renderiza con `render(summary)`.

### 3. `works` (`glob({ pattern: '**/*.md', base: './src/content/works' })`)
```markdown
---
name: Empresa
position: Cargo
startDate: 2021-12-01
endDate:
isRemote: true
---

Descripción en Markdown...
```
- `startDate` y `endDate` son fechas YAML sin comillas (`z.date()`); un `endDate:` vacío se interpreta como `null` (empleo actual).

### 4. `projects` (`glob({ pattern: '**/*.md', base: './src/content/projects' })`)
```markdown
---
name: "Nombre del proyecto"
url: "https://ejemplo.com"
github: "https://github.com/usuario/repo"
highlights: ["Astro", "TypeScript"]
isActive: true
---

Descripción breve en Markdown...
```
- `url`, `github` e `isActive` (default `false`) son opcionales.

## Uso en componentes

```astro
---
import { getCollection, getEntry } from 'astro:content';

const [entry, summary, works, projects] = await Promise.all([
  getEntry('cv', LANG),
  getEntry('summary', LANG),
  getCollection('works', ({ id }) => id.startsWith(`${LANG}/`)),
  getCollection('projects', ({ id }) => id.startsWith(`${LANG}/`)),
]);
---
```
