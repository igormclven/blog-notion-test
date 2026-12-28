# Blog Notion

Plantilla reusable de blog creada con **Next.js 16**, **React 19**, **TypeScript** y la **API oficial de Notion**. Incluye App Router, Markdown v2, modo demo, preview seguro, Atom, sitemap y pruebas locales.

Repositorio: https://github.com/igormclven/blog-notion-test

## Características

- App Router y Server Components.
- Contenido gestionado desde una base de datos de Notion.
- Renderizado Markdown con GFM, código, matemáticas y tablas.
- Modo demo sin credenciales.
- Preview de borradores con enlaces firmados y Draft Mode.
- Feed Atom, sitemap y robots.
- Diseño responsive, accesible y configurable.
- TypeScript estricto, ESLint, Prettier, Vitest y Playwright.

## Requisitos

- Node.js 26.
- npm 11.
- Cuenta de Notion con acceso a crear integraciones y compartir páginas.

## Inicio rápido

```bash
git clone https://github.com/igormclven/blog-notion-test.git
cd blog-notion-test
npm install
npm run dev
```

Sin configurar Notion, la aplicación muestra un post de demostración en `/blog`.

## Configuración

Copia el archivo de ejemplo:

```bash
cp .env.example .env.local
```

### Modo demo

```env
DEMO_MODE=true
```

Con `DEMO_MODE=auto`, la demo se activa cuando no existen credenciales oficiales de Notion.

## Conectar Notion oficial

1. Crea una integración interna o un token de acceso personal en el portal de desarrolladores de Notion.
2. Crea una página en blanco que actuará como padre de la base de datos.
3. Comparte esa página con la integración.
4. Configura las variables:

```env
NOTION_API_TOKEN=tu_token_oficial
NOTION_PARENT_PAGE_ID=id_de_la_pagina_padre
SITE_URL=http://localhost:3000
PREVIEW_SECRET=un_secreto_largo_y_aleatorio
DEMO_MODE=auto
```

5. Crea la base de datos:

```bash
npm run notion:setup
```

6. Copia el `NOTION_DATA_SOURCE_ID` que imprime el script a `.env.local`:

```env
NOTION_DATA_SOURCE_ID=id_de_la_fuente_de_datos
```

7. Valida la conexión y el esquema:

```bash
npm run notion:check
```

## Modelo de contenido

Cada fila de la base de datos es un post:

| Propiedad   | Tipo         | Descripción                                           |
| ----------- | ------------ | ----------------------------------------------------- |
| `Title`     | Title        | Título del post                                       |
| `Slug`      | Rich text    | URL relativa; se genera desde el título si está vacío |
| `Published` | Checkbox     | Controla si aparece en el blog público                |
| `Date`      | Date         | Fecha de publicación                                  |
| `Authors`   | People       | Autores del post                                      |
| `Excerpt`   | Rich text    | Resumen para listados y metadatos                     |
| `Cover`     | Cover nativo | Imagen de portada de la página                        |
| `Tags`      | Multi-select | Etiquetas opcionales                                  |

El contenido del post se escribe directamente en la página de Notion y se consume mediante Markdown v2.

## Preview de borradores

Genera un enlace válido durante 15 minutos:

```bash
npm run preview:link -- mi-post
```

El enlace activa Draft Mode y permite ver borradores sin publicarlos. Para salir, usa el enlace del aviso de preview.

## Migración desde la API privada anterior

Si todavía tienes el contenido antiguo basado en `token_v2`, añade temporalmente:

```env
NOTION_TOKEN=token_v2_antiguo
BLOG_INDEX_ID=id_de_la_pagina_antigua
```

Después ejecuta:

```bash
npm run notion:migrate
```

El script es idempotente por `Slug`. Una vez completada la migración, elimina `NOTION_TOKEN` y `BLOG_INDEX_ID` de `.env.local`.

## Scripts disponibles

```bash
npm run dev            # Desarrollo
npm run build          # Build de producción
npm start              # Servidor de producción
npm run typecheck      # TypeScript
npm run lint           # ESLint
npm run format         # Formatear
npm run format:check   # Validar formato
npm test               # Pruebas unitarias e integración
npm run test:e2e       # Pruebas E2E con Playwright
npm run notion:check   # Validar Notion
npm run notion:setup   # Crear/verificar la base de datos
npm run notion:migrate # Migrar contenido antiguo
npm run preview:link   # Generar enlace de preview
```

## Pruebas

```bash
npm test
npx playwright install chromium
npm run test:e2e
```

Las pruebas E2E usan el modo demo y no requieren credenciales de Notion.

## Seguridad

- Las credenciales solo se usan en el servidor.
- El preview usa tokens HMAC con expiración.
- El endpoint de assets valida dominios de Notion y limita redirecciones y tamaño.
- Se incluyen headers CSP, HSTS, anti-clickjacking y protección de tipos MIME.
- `.env.local` está ignorado por Git.

## Créditos

Este proyecto está inspirado en el trabajo de **ijjk**. Créditos originales:

- Guillermo Rauch: idea inicial.
- Shu Ding: ayuda con el diseño.
- Luis Alvarez: ayuda con el diseño y detección de errores.

La licencia MIT se conserva en `license`.
