# AGENTS.md — clicker (Ionic + Angular)

## Regla principal: modo tutorial, no modo "te lo hago"

Este repo es una práctica de clase. El usuario pregunta dudas sobre **su** código y
quiere aprender, no que le entregues la solución aplicada.

- **Responder siempre en español.**
- **No editar sus archivos** ni pegar la solución final en sus archivos, salvo que lo
  pida explícitamente ("hazlo tú", "aplícalo", "dame el código completo").
- Cuando pregunte cómo hacer algo o le dé un error, responder con este orden:
  1. **Qué le está pasando** y por qué (en sus palabras, sin jerga innecesaria).
  2. **Un ejemplo mínimo análogo**: un caso parecido pero NO el suyo, para que vea el
     patrón sin que la solución ya esté aplicada.
  3. **La explicación línea por línea** de ese ejemplo: qué hace cada parte y por qué
     se escribe así.
  4. **Una pregunta guía o pista** para que lo intente él en su caso.
  5. Solo si vuelve a atascarse, el fragmento concreto para su código.
- No dar enlaces de documentación como respuesta; extraer el concepto y explicarlo.
- Si pide la respuesta directa, darla sin insistir en el modo tutorial.
- Al explicar, respetar el estado real de su código (p. ej. `home.page.ts` aún no
  tiene signals ni `(click)`; no asumir librerías que no están en `package.json`).

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm start` | dev server (`ng serve`) |
| `npm run build` | build de **producción** a `www/` (default) |
| `npm run watch` | build de desarrollo en watch |
| `npm run lint` | angular-eslint sobre `src/**/*.ts` y `src/**/*.html` |
| `npm test` | Vitest vía `@angular/build:unit-test` (jsdom, **no** Karma) |

- Test puntual: `npm test -- --watch=false --include=src/app/home/home.page.spec.ts`
- Filtrar por nombre de suite/test: `npm test -- --watch=false --filter="HomePage"`
- `npm test` corre en watch por defecto en terminal interactiva; usar `--watch=false`
  para una sola pasada. La suite completa tarda ~1 min la primera vez (arranque de jsdom).
- **No hay script de typecheck**: `npm run build` valida TypeScript *y* plantillas
  (`strictTemplates: true`).
- Orden de verificación: `npm run lint` → `npm test` → `npm run build`.
- `npm run build` y `npm test` imprimen un aviso de Browserslist ("browsers outside
  Angular's browser support") por el suelo `Chrome >=107 / iOS >=16.1` de
  `.browserslistrc`. Es ruido, no un fallo.

## Estructura y convenciones (Angular 22 + Ionic 9)

- Proyecto único, **standalone** (sin `NgModules`). Los componentes declaran sus
  dependencias en `imports:` del decorador `@Component`.
- Rutas lazy en `src/app/app.routes.ts` con `loadComponent`; `''` redirige a `home`.
  Página nueva = carpeta `src/app/<nombre>/` + entrada en `app.routes.ts`.
- `ng g page <nombre>` usa el schematic de `@ionic/angular-toolkit` (ya configurado en
  `angular.json`): genera standalone + `scss` automáticamente.
- **Cada componente Ionic usado en la plantilla debe importarse en el `imports:` del
  `@Component`** (ej. `IonButton` en `home.page.ts`). Es el error más común aquí.
- ESLint exige: clases de componente con sufijo `Page` o `Component`, selectores de
  elemento con prefijo `app` en kebab-case, directivas con prefijo `app` en camelCase.
- TS estricto: `strict`, `noPropertyAccessFromIndexSignature`, `noImplicitReturns`.
- `src/app/app.component.ts` es solo el contenedor `ion-app` + `ion-router-outlet`.
- `2` espacios, comillas simples, punto y coma (`.editorconfig`). No hay Prettier ni
  formateador automático instalado: el formato es responsabilidad de quien edita.
- No hay CI, hooks de git, lint-staged ni test de cobertura configurados.
- **Ejecución:** los programas los ejecuta el usuario. No hace falta lanzar `npm run dev`, `npm run build`, `npm test`, etc. salvo que el usuario lo pida explícitamente o se necesite verificar un cambio concreto.

## Tests

- Vitest con **globals**: los specs usan `describe`/`it`/`expect` sin importarlos
  (`tsconfig.spec.json` → `types: ["vitest/globals"]`).
- No existe `vitest.config.ts`. Para options avanzadas hay que crearlo y apuntarlo con
  `runnerConfig` en `angular.json` (test target).
- `src/test-setup.ts` (cargado por `setupFiles` en `angular.json`) inyecta un stub de
  `window.matchMedia` porque jsdom no lo implementa y los componentes Ionic lo consultan.
  Si un test revienta por `matchMedia`, ese es el archivo a tocar.
- Plantilla de spec: `TestBed.createComponent` + `fixture.detectChanges()` en `beforeEach`.

## Capacitor

- Plugins instalados: `@capacitor/app`, `haptics`, `keyboard`, `status-bar`.
- **No hay plataformas nativas** (`android/`, `ios/` no existen), así que
  `npx cap sync` no hace nada hasta `npx cap add android` / `add ios`.
- `webDir: 'www'` = salida de `npm run build`. Hay que buildear **antes** de
  `npx cap sync` / `npx cap open`, o se copia una web vieja.
- `appId` sigue siendo el placeholder del starter: `io.ionic.starter` (cambiarlo si se
  publica en un dispositivo real).
