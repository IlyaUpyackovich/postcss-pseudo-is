# 0.4.0 - 2026-12-14

Anyone Still Here?

- Skip rules without `:is(` before parsing the selector. These rules keep their original whitespace.
- Update `postcss-selector-parser` to 7.
- Require Node.js 18 or later.
- Expand nested `:is()`, such as `:is(a, :is(b, c))`.
- Leave `:is()` inside other pseudo-classes as it is. Before, such selectors threw an error.
- Put a tag from `:is()` in front of its compound: `.a:is(b)` becomes `b.a`, not `.ab`.
- Leave `:is` without arguments, such as `:is()`, as it is.
- Add TypeScript types.
- Limit package code to `index.js` and `index.d.ts`.

# 0.1.0 - 2020-05-02

✨ Initial development release

This project adheres to [Semantic Versioning](http://semver.org/).
