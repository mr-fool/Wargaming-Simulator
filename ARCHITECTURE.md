# Architecture

This document describes the software architecture visible at the repository level. It focuses on application boundaries and developer orientation rather than domain-specific simulation algorithms.

## 1. System overview

The repository is organised as a multi-part application:

- **Frontend:** a Next.js/TypeScript application under `src/`.
- **Backend service:** a separate Node.js project under `mini-services/minisim-api/`.
- **Python engine:** the backend is responsible for invoking the Python engine.
- **Desktop shell:** Electron integration under `electron/`.
- **Static assets:** files served by the frontend from `public/`.

The browser and desktop experiences share the frontend application. Desktop mode adds the Electron shell; browser mode runs the frontend and backend as separate development processes.

## 2. Repository map

| Path | Responsibility | Notes |
|---|---|---|
| `src/` | Frontend application source | Next.js/TypeScript application code. Inspect this directory for current route, component, and library names. |
| `public/` | Static assets | Frontend-served assets such as images and other public files. |
| `electron/` | Desktop integration | Electron-related startup and packaging code. |
| `mini-services/minisim-api/` | Backend service | Separate Node.js project; coordinates requests that require the Python engine. |
| `package.json` | Root project manifest | Root scripts and dependencies. |
| `package-lock.json` | Root dependency lock | Reproducible npm dependency resolution for the root project. |
| `next.config.ts` | Next.js configuration | Framework configuration. |
| `tsconfig.json` | TypeScript configuration | TypeScript compiler settings. |
| `eslint.config.mjs` | Lint configuration | ESLint rules/configuration. |
| `postcss.config.mjs` | CSS processing configuration | PostCSS setup. |
| `ARCHITECTURE.md` | This document | High-level software map. |
| `PARAMETERS.md` | Configuration reference | General runtime and data-documentation conventions. |

This table intentionally records only responsibilities supported by the repository layout and project-level documentation. Add specific source-file names only after checking that they still exist and confirming their role in the code.

## 3. Runtime modes

### Browser development mode

The browser workflow uses two independently started processes:

1. The backend development process runs from `mini-services/minisim-api`.
2. The frontend development process runs from the repository root.
3. The user opens the frontend at `http://localhost:3000`.
4. The frontend communicates with the backend for work that requires the Python engine.

Both processes must remain available during a browser session.

### Desktop mode

The root `npm run desktop` command is the documented desktop entry point. It starts the desktop application workflow and opens an Electron window.

The exact process orchestration is implementation-dependent; consult the current root scripts and `electron/` source before changing startup behaviour.

## 4. High-level request lifecycle

The documented application boundary can be represented as:

```text
User
  |
  v
Frontend (Next.js / TypeScript, src/)
  |
  v
Backend service (mini-services/minisim-api/)
  |
  v
Python engine
  |
  v
Backend response
  |
  v
Frontend presentation
```

This is a conceptual component diagram, not a specification of the transport protocol, request schema, or internal engine algorithm. Those details should be documented only from the corresponding implementation and tests.

## 5. Component responsibilities

### Frontend — `src/`

The frontend is responsible for the user-facing application: presenting screens, collecting user input, initiating application actions, and displaying returned information.

When documenting individual frontend files, record:
- the route or UI area the file belongs to;
- whether it is a page, reusable component, hook, utility, or type definition;
- the data it receives and emits at the application boundary;
- any user-visible loading and error states.

### Backend — `mini-services/minisim-api/`

The backend is a separate Node.js service. The project documentation identifies it as the component that runs or coordinates the Python engine.

When documenting backend files, record:
- the service entry point;
- how it is started;
- how it locates the Python executable;
- how it reports process failures;
- the frontend-facing API contract, based on the actual route and validation code.

Do not document an endpoint, port, or payload shape unless it has been verified in source code.

### Python engine

The Python engine performs the computation delegated by the backend. Keep its software integration contract separate from domain-specific model details.

Useful general integration documentation includes:
- supported Python version;
- how the executable is selected (`PYTHON_BIN`);
- input/output serialization format, if verified;
- process exit and error handling;
- dependency installation requirements.

### Electron — `electron/`

Electron provides the desktop application integration. Keep desktop-specific lifecycle, window configuration, and packaging instructions in this area of the documentation.

### Static assets — `public/`

The `public/` directory contains assets made available to the frontend. Document asset ownership and licensing when adding files.

## 6. Development commands

From the repository root:

```bash
npm install
npm run dev
```

For the backend, from `mini-services/minisim-api`:

```bash
npm install
npm run dev
```

For the desktop entry point, from the repository root:

```bash
npm run desktop
```

The root and backend are separate npm projects, so install dependencies in both locations.

## 7. Error boundaries and diagnostics

For maintainability, errors should be distinguishable by layer:

- **Frontend errors:** input/display issues and failed backend communication.
- **Backend errors:** request validation, process startup, and service-level failures.
- **Python process errors:** missing executable, non-zero exit, or invalid output.
- **Desktop errors:** Electron startup and window lifecycle problems.

Log enough information to diagnose a failure, but avoid logging secrets, personal data, or unnecessarily sensitive user input.

## 8. Safe documentation maintenance

When the implementation changes:

1. Verify directory and file names against the current branch.
2. Confirm the actual startup commands in `package.json` files.
3. Confirm environment-variable names and defaults in code.
4. Confirm API contracts from route handlers and their tests.
5. Keep software integration documentation separate from domain-model documentation.
6. Do not invent units, defaults, constraints, or behaviour that are not enforced by the implementation.
