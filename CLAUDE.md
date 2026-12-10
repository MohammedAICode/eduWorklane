# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Any functionality or module context is present inside the `@context` dir (`context/`). The entire context for each module is stored there, clearly and in a very simple format. Start with `context/global.md`.

## Strict rules
- Do not change the project structure.
- Do not create any new md file related to context. Use the `context/` dir to store it if needed.

## Code rules
1. No comments in the code. If any context or info needs to be kept, put it in the `context/` dir.
2. Write clear and simple code. Keep the number of lines in each file limited.
3. DB calls are present in the service files only. No DB calls in controller files.
4. Each request is routed like this: app -> server -> module -> route -> controller -> service.
5. Before writing any code, check the existing code. If anything can be reused with small changes without breaking functionality, reuse it instead of writing new functions every time.
6. Add tests for every piece of code that is written, in the same change. Tests use Vitest and live only in each server project's `tests/` dir (mirroring `src/`, e.g. `tests/utils/env.schema.test.ts`), never next to the module code.
7. Validate anything requested in the prompt before giving a solution. Validate the solution from the web if necessary, or from the code. No guesses and no random solutions. Everything must be a concrete solution against the code.
8. Every route in core and hub responds with the same shape `{ error: boolean, data: {}, message }`. Always use `sendSuccess` / `sendError` from `src/utils/response.ts` (type `ApiResponse`). Never call `res.json` directly.
9. HTTP status codes and messages are constants only: `src/utils/constants/http-status.ts` (`HTTP_STATUS`) and `src/utils/constants/messages.ts` (`MESSAGES`). No inline status numbers or message strings.
10. Errors are thrown, not handled per route: throw `AppError(status, message)` from services or controllers. The global `errorHandler` and `notFoundHandler` in `src/middleware/error.middleware.ts` turn them into the standard response.

## Client rules (worklane-console, worklane-app)
11. Each component and page is its own folder with a separate CSS file (`Name/Name.tsx` + `Name/Name.css`). CSS files use Tailwind through `@reference '../../index.css'` and `@apply`.
12. Colors (light and dark sets), fonts and font sizes come only from `src/constants/theme.ts`. Never hard-code them in components or CSS. Every new color must exist in both modes and pass the contrast tests.
13. All API calls go through `src/services` (axios instance in `api.ts`, one `<module>.service.ts` per module, exported from `index.ts`). Components never call axios directly.
14. Paths, routes and UI messages are constants in `src/constants`. Icons come from `react-icons`, routing from `react-router-dom`.
15. Tests live only in the project's `tests/` dir, mirroring `src/`. Run them from a terminal whose path starts with an uppercase drive letter (`D:\`), or Vitest fails to find the suite.
