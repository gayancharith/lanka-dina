# Coding standards

Read during review: by the pre-PR reviewer agent and by people. These are judgement calls; anything a script can check is a test in `__tests__/project-rules.test.ts` instead.

- **Smallest change that does the job.** Delete code the change makes unnecessary, reuse the existing helper, and add an abstraction once it has a second caller.
- **Code explains itself.** A comment states a non-obvious why: a workaround, an external constraint. Clear names carry the what.
- **Scope matches the purpose.** A fix ships alone; scripts, docs and refactors it didn't need go in their own PR.
- **Decisions are written down.** A change to what users see either follows an entry in `docs/decisions.md` or adds one. A recommendation between behaviors lists the options and their tradeoffs before choosing.
- **Proof beats confidence.** Each bug fix comes with a test that fails without it, and each claim in the PR body names the command or device that showed it.
