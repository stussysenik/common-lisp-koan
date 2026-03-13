import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

export default defineConfig({
  integrations: [
    starlight({
      title: "Common Lisp Koans",
      description:
        "Interactive Common Lisp learning platform — data is code, code is data",
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/s3nik/common-lisp-koan",
        },
      ],
      sidebar: [
        {
          label: "Getting Started",
          items: [
            { label: "Prerequisites", slug: "getting-started/prerequisites" },
            { label: "Installation", slug: "getting-started/installation" },
            { label: "Your First Koan", slug: "getting-started/first-koan" },
          ],
        },
        {
          label: "Philosophy",
          items: [
            { label: "Data is Code", slug: "philosophy/data-is-code" },
            { label: "Immutability", slug: "philosophy/immutability" },
            {
              label: "Tree-Relational Thinking",
              slug: "philosophy/tree-relational",
            },
          ],
        },
        {
          label: "Koans",
          items: [
            {
              label: "1. The Parenthesized World",
              slug: "koans/sexp-duality",
            },
            { label: "2. Self-Labeling Data", slug: "koans/keywords-data" },
            {
              label: "3. Trees All the Way Down",
              slug: "koans/tree-syntax",
            },
            {
              label: "4. Lists as Tables",
              slug: "koans/relational-modeling",
            },
            {
              label: "5. Code that Writes Code",
              slug: "koans/macros-codegen",
            },
            { label: "6. The Immutable Way", slug: "koans/immutability" },
          ],
        },
        {
          label: "Architecture",
          items: [
            { label: "System Overview", slug: "architecture/overview" },
            { label: "Adding Koans", slug: "architecture/adding-koans" },
          ],
        },
      ],
      customCss: ["./src/styles/custom.css"],
    }),
  ],
});
