import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({
  baseDirectory: dirname(fileURLToPath(import.meta.url)),
});

/**
 * Flat config, because `next lint` is deprecated in Next 15 and the repo had no
 * ESLint config at all — `npm run lint` used to drop into an interactive prompt.
 * Run it directly with `npm run lint`.
 */
const config = [
  {
    ignores: [
      ".next/**",
      "out/**",
      "node_modules/**",
      // The packaged bundle. Its own `node_modules` is not covered by the
      // pattern above — that one is anchored at the project root — so without
      // this a `deploy/` on disk turns `npm run lint` into thousands of errors
      // from other people's code.
      "deploy/**",
      "design/**",
      "next-env.d.ts",
    ],
  },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      // Product grids, Logo, CartDrawer and FeaturedProducts use raw <img> by
      // existing convention; `images.unoptimized` makes it equivalent at
      // runtime today. Revisit when the app moves to the Node runtime.
      "@next/next/no-img-element": "off",
    },
  },
  {
    // Deployment templates, not app code. They are copied verbatim into the
    // standalone bundle and run by node on the server, where the folder has no
    // `"type": "module"` — so CommonJS `require` is the only thing that works.
    files: ["scripts/deploy/**/*.js"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
];

export default config;
