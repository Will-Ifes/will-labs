import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const packages = ["tokens", "ui", "ui-react"];
const alwaysIncluded = new Set(["package.json", "README.md", "LICENSE"]);
const forbidden = /(^|\/)(\.env|\.npmrc|.*\.(map|log|tgz)|node_modules\/)/;
const errors = [];

const readManifest = (name) =>
  JSON.parse(readFileSync(`packages/${name}/package.json`, "utf8"));

const matchesFilesField = (path, patterns) =>
  patterns.some((pattern) => {
    if (pattern.startsWith("*.")) {
      return !path.includes("/") && path.endsWith(pattern.slice(1));
    }
    return path === pattern || path.startsWith(`${pattern}/`);
  });

const packedFiles = (manifest) => {
  const npmCli =
    process.env.npm_execpath ??
    (process.platform === "win32"
      ? join(dirname(process.execPath), "node_modules/npm/bin/npm-cli.js")
      : undefined);
  const output = execFileSync(
    npmCli ? process.execPath : "npm",
    [
      ...(npmCli ? [npmCli] : []),
      "pack",
      "--dry-run",
      "--json",
      "-w",
      manifest.name,
    ],
    { encoding: "utf8" },
  );
  const [result] = JSON.parse(output);
  return result.files.map((file) => file.path);
};

const manifests = packages.map(readManifest);
const version = manifests[0].version;
const tag = process.env.RELEASE_TAG;

function versionFor(name) {
  if (tag === undefined) {
    if (name === "@will-labs/ui-react")
      return "1.1.0-preview.26-readability.47";
    if (name === "@will-labs/ui") return "1.0.1-readability.3";
  }
  return version;
}

if (tag !== undefined && tag !== `v${version}`) {
  errors.push(`tag ${tag} não corresponde à versão v${version}`);
}

for (const [index, manifest] of manifests.entries()) {
  const folder = `packages/${packages[index]}`;
  const expectedVersion = versionFor(manifest.name);
  if (manifest.version !== expectedVersion) {
    errors.push(
      `${manifest.name}: versão ${manifest.version}, esperado ${expectedVersion}`,
    );
  }
  if (manifest.private) errors.push(`${manifest.name}: marcado como private`);
  if (manifest.license !== "MIT")
    errors.push(`${manifest.name}: license deve ser MIT`);
  if (manifest.publishConfig?.access !== "public") {
    errors.push(`${manifest.name}: publishConfig.access deve ser public`);
  }
  if (manifest.repository?.directory !== folder) {
    errors.push(`${manifest.name}: repository.directory deve ser ${folder}`);
  }
  for (const [dependency, range] of Object.entries(
    manifest.dependencies ?? {},
  )) {
    if (
      dependency.startsWith("@will-labs/") &&
      range !== versionFor(dependency)
    ) {
      errors.push(
        `${manifest.name}: ${dependency} deve usar a versão ${versionFor(dependency)}`,
      );
    }
  }
  const files = packedFiles(manifest);
  for (const required of alwaysIncluded) {
    if (!files.includes(required))
      errors.push(`${manifest.name}: falta ${required}`);
  }
  for (const path of files) {
    const allowed =
      alwaysIncluded.has(path) || matchesFilesField(path, manifest.files);
    if (!allowed || forbidden.test(path)) {
      errors.push(`${manifest.name}: arquivo inesperado no pacote: ${path}`);
    }
  }
  const exported = Object.values(manifest.exports ?? {}).flatMap((target) =>
    typeof target === "string" ? [target] : Object.values(target),
  );
  for (const target of exported) {
    if (!files.includes(target.replace(/^\.\//, ""))) {
      errors.push(
        `${manifest.name}: export aponta para arquivo ausente: ${target}`,
      );
    }
  }
  console.log(`${manifest.name}@${manifest.version}: ${files.length} arquivos`);
}

if (errors.length) {
  console.error(errors.map((error) => `✗ ${error}`).join("\n"));
  process.exit(1);
}
console.log("Pacotes prontos para publicação.");
