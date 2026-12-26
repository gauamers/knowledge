# Startup diagnostics

The bootstrap is isolated under `src/bootstrap/`. It coordinates startup without taking ownership of application, domain, or persistence rules.

## Startup sequence

1. The HTML shell starts a watchdog before the JavaScript entry module loads. If the application has not confirmed startup within 30 seconds, the shell stops waiting and displays a recoverable failure screen.
2. `boot-checks.ts` verifies the runtime, feature registry, storage contract, domain utility, and loaded design tokens.
3. Each module-boundary check is reported separately. The visual status advances at 500 ms intervals so the diagnostic list remains readable.
4. `DictionaryApp.init` reports the actual storage, library-read, and interface-render stages.
5. The status message can rotate every three seconds while a stage remains active. The timer is a hard deadline, not a fabricated completion estimate.

## What is being verified

The browser executes the bundled dependency graph, so source files are not necessarily fetched one by one. The list therefore checks the essential runtime boundaries and their contracts, rather than claiming to inspect individual network requests for every source file.

A failed check displays its source path and stops the remaining startup sequence. A timeout aborts subsequent application work. Existing IndexedDB and localStorage namespaces are not renamed by this diagnostic layer.
