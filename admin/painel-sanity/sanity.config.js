import { defineConfig } from "sanity";
import { visionTool } from "@sanity/vision";
import { schemaTypes } from "./schemaTypes/index.js";

export default defineConfig({
  name: "dolce-delicia",
  title: "Dolce Delícia",
  projectId: "nz1ne818",
  dataset: "production1",
  plugins: [visionTool()],
  schema: { types: schemaTypes }
});
