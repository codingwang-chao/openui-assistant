/**
 * `isDevelopment()` — the one place this library reads the build mode.
 *
 * WHAT WENT WRONG. Seven components wrote `process.env.NODE_ENV !== "production"`
 * inline to guard a development warning. That expression is correct and it is
 * what React itself compiles against, so it asks nothing of a consumer's bundler
 * that React has not already asked. What it asks of a consumer's TYPE checker is
 * `@types/node`, and the artifact template does not ship it — so an application
 * built from the template the way the documentation describes fails
 * `tsc --noEmit` with six `Cannot find name 'process'` errors before it renders
 * anything.
 *
 * That was invisible here for a reason worth writing down: `fixtures/artifact-app`
 * type-checks inside this repository, and TypeScript resolves `@types/node`
 * upward into the repo's own `node_modules`. The fixture passed **because of
 * where it sits**, not because of what it contains. `--listFiles` names the file
 * it loads, and the path starts with this repository.
 *
 * WHY NOT `import.meta.env.DEV`. It was the first suggestion and it is a trap
 * for a component library: `import.meta.env` is Vite's, and this library is
 * installed with `npx shadcn add` into whatever the consumer already has —
 * Next.js most often, where `import.meta.env` is undefined and reading `.DEV`
 * off it throws. That trades a type error at build time for a crash at runtime
 * in the largest host ecosystem. `process.env.NODE_ENV` is the portable one:
 * every bundler replaces it, Vite included, and React's own code depends on it.
 *
 * WHY NOT ADD `@types/node` TO THE TEMPLATE. Two reasons. The template is not
 * in this repository, so that fix would have to be made in somebody else's, and
 * a browser component library that makes its consumers install Node's type
 * definitions has exported a problem rather than solved one.
 *
 * So the expression stays and its type moves here. The declaration below is
 * module-scoped: it shadows the global inside this file only, which is why it
 * neither needs `@types/node` nor collides with it in a consumer that has it.
 *
 * DEAD CODE. The warnings must still vanish from a production bundle. Behind a
 * function this is one inlining step further away than a literal was, so it is
 * measured rather than assumed — `check-dev-elimination` builds and greps for a
 * warning string, and it is wired into `verify`.
 */

/**
 * The one property of `process` this library reads. Declared rather than
 * imported: `@types/node` describes a runtime this code never runs in, and the
 * consumer should not have to install it to type-check a browser component.
 */
declare const process: { env: { NODE_ENV?: string } }

/**
 * True in every build that is not a production build.
 *
 * Written as the bare comparison so a bundler's constant replacement still sees
 * the shape it looks for — `process.env.NODE_ENV` is substituted textually, and
 * a cleverer expression is one a bundler can fail to recognise.
 */
export const isDevelopment = (): boolean => process.env.NODE_ENV !== "production"
