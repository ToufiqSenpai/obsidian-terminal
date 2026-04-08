import esbuild from "esbuild";
import { copyFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const production = process.argv[2] === "production";
const BUILD_CONFIG_PATH = "build.config.json";
const MANIFEST_PATH = "manifest.json";
const BUILD_ARTIFACTS = ["main.js", "manifest.json", "styles.css", "versions.json"];

const context = await esbuild.context({
  entryPoints: ["main.ts"],
  bundle: true,
  external: ["obsidian", "electron", "@codemirror/*", "node:*"],
  format: "cjs",
  platform: "browser",
  target: "es2020",
  sourcemap: production ? false : "inline",
  logLevel: "info",
  outfile: "main.js"
});

if (production) {
  await context.rebuild();
  await context.dispose();
  await deployBuildArtifacts();
} else {
  await context.watch();
}

async function deployBuildArtifacts() {
  const buildConfig = await readJsonFile(BUILD_CONFIG_PATH);
  const manifest = await readJsonFile(MANIFEST_PATH);

  if (!isRecord(buildConfig) || typeof buildConfig.vaultPath !== "string" || buildConfig.vaultPath.trim() === "") {
    throw new Error(
      "Invalid build.config.json: expected a non-empty string at \"vaultPath\"."
    );
  }

  if (!isRecord(manifest) || typeof manifest.id !== "string" || manifest.id.trim() === "") {
    throw new Error("Invalid manifest.json: expected a non-empty string at \"id\".");
  }

  const vaultPath = buildConfig.vaultPath;
  const pluginDirectory = path.join(vaultPath, ".obsidian", "plugins", manifest.id);
  await mkdir(pluginDirectory, { recursive: true });

  await Promise.all(
    BUILD_ARTIFACTS.map(async (fileName) => {
      const sourceFile = path.resolve(fileName);
      const destinationFile = path.join(pluginDirectory, fileName);
      await copyFile(sourceFile, destinationFile);
    })
  );

  process.stdout.write(`Copied plugin files to ${pluginDirectory}\n`);
}

async function readJsonFile(filePath) {
  try {
    const contents = await readFile(filePath, "utf8");
    return JSON.parse(contents);
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to read ${filePath}: ${error.message}`);
    }

    throw new Error(`Failed to read ${filePath}.`);
  }
}

function isRecord(value) {
  return typeof value === "object" && value !== null;
}
