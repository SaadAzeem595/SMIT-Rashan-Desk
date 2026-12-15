# AGENTS.md: rules for AI in this project

## 1. About the project
Ration Desk is a web app for a welfare desk in Karachi. Volunteers register families, keep stock, give monthly ration and read a monthly report. It replaces a paper register and WhatsApp.

## 2. Tech and folders
- Next.js (App Router) with TypeScript. Tests with Vitest.
- `app/` holds pages and screen code only.
- `lib/` holds business rules and data only. No React, no storage code.
- `tests/` holds one test file per feature.
- `specs/` holds the spec, plan and tasks for each feature, in its own folder.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
- Read AGENTS.md, then the feature's spec, plan and tasks before touching any file.
- Do one task at a time. When it is done, stop and report; do not start the next task.
- Write the tests for a task before its code, and run them to see them fail first.
- If the spec is unclear or a rule is missing, stop and ask. Never guess a rule.
- When a rule changes, change the spec first, then the tests, then the code.

## 5. Code rules
- Keep every business rule in `lib/ration-desk.ts`. Pages call it and only show what it returns.
- Keep functions small, with plain names and one job each.
- Do not change the names, inputs or outputs in `lib/ration-desk.ts`.
- Do not add a library or create files outside the plan without asking first.
- Fix TypeScript errors properly instead of hiding them with `any` or an ignore comment.

## 6. Testing rules
- Every acceptance criterion gets a test named with its ID, like `R8-a: ...`.
- Never delete a test, add `.skip` or `.only`, or change an expected answer just to make a test pass.
- Test the normal case and the limits: at, just below and just above.
- Test that a refused action changes nothing (nothing saved, stock unchanged, no slip used).

## 7. Git rules
- Never commit straight to `main`. Work on the branch named in the assignment.
- Commit after each finished task with a short message naming the task or the spec.
- Push the branch and open a pull request. Merge only when tests and build are green.

## 8. Safety and data
- Use made-up names, CNICs and phone numbers only. Never add a real person's details.
- Never show a full CNIC on screen. Always use `maskCnic`.
- Never commit secrets or `.env.local`. Secrets stay in local files or in Vercel settings.
- Ask before installing a package, deleting a file, or running a command you do not understand.

## 9. A task is done when
- The task's tests pass and no old test turned red.
- `npm run build` passes.
- The task is ticked in `tasks.md` and committed.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.
- `getPackage(members)` was added for the Stock screen. It returns the package size and the five amounts; keep its input and output as they are.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
