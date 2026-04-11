import { defineConfig } from "oxlint";

export default defineConfig({
  plugins: ["jsdoc", "eslint", "typescript", "oxc", "import", "promise", "node"],
  options: { typeAware: true, typeCheck: true },
});
