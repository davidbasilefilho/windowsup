const TARGETS = [
  "windows-x64",
  "windows-arm64",
  "darwin-x64",
  "darwin-arm64",
  "linux-x64",
  "linux-arm64",
] as const;

function getBunTarget(flag: string): string {
  return `bun-${flag}`;
}

function printHelp(): void {
  console.log(`Usage: bun src/build.ts [options]
Options:
  -h, --help           Show this help message
  -t, --target <target>  Build for target (default: current machine)
                        Targets: ${TARGETS.join(", ")}, all`);
  process.exit(0);
}

const helpIdx = process.argv.findIndex((arg) => arg === "-h" || arg === "--help");
if (helpIdx >= 0) {
  printHelp();
}

function resolveTarget(targetFlag: string | undefined): {
  compile: boolean;
  target?: string;
  outDir: string;
  outFile: string;
} {
  if (!targetFlag || targetFlag === "null") {
    return { compile: true, outDir: "./bin", outFile: "windowsup" };
  }

  if (targetFlag === "all") {
    return { compile: false, target: "all", outDir: "./bin", outFile: "" };
  }

  const normalized = targetFlag.toLowerCase().replace(/^-+/, "");
  if (normalized === "all") {
    return { compile: false, target: "all", outDir: "./bin", outFile: "" };
  }

  const found = TARGETS.find((t) => t === normalized);
  if (!found) {
    console.error(`Unknown target: ${targetFlag}`);
    console.error(`Available targets: ${TARGETS.join(", ")}, all`);
    process.exit(1);
  }
  return {
    compile: false,
    target: getBunTarget(found),
    outDir: "./bin",
    outFile: `windowsup-${found}`,
  };
}

const targetIdx = process.argv.findIndex((arg) => arg.startsWith("--target") || arg === "-t");
const targetFlag =
  targetIdx >= 0
    ? process.argv[targetIdx]?.includes("=")
      ? process.argv[targetIdx].split("=")[1]
      : process.argv[targetIdx + 1]
    : undefined;
const config = resolveTarget(targetFlag);

if (config.target === "all") {
  console.log("Building all targets...");
  const builds = TARGETS.map(async (flag) => {
    console.log(`Building ${flag}...`);
    const result = await Bun.build({
      entrypoints: ["./src/index.ts"],
      compile: { target: getBunTarget(flag) as any, outfile: `${config.outDir}/windowsup-${flag}` },
    });
    if (result.success) {
      console.log(`Built windowsup-${flag}`);
    } else {
      console.error(`Failed to build ${flag}`);
      for (const log of result.logs) {
        console.error(log.message);
      }
    }
  });
  await Promise.all(builds);
} else if (config.compile) {
  console.log("Building for current machine...");
  const result = await Bun.build({
    entrypoints: ["./src/index.ts"],
    compile: { outfile: `${config.outDir}/${config.outFile}` },
  });
  if (result.success) {
    console.log(`Built ${config.outDir}/${config.outFile}`);
  } else {
    console.error("Build failed");
    for (const log of result.logs) {
      console.error(log.message);
    }
  }
} else if (config.target) {
  console.log(`Building for ${config.target}...`);
  const result = await Bun.build({
    entrypoints: ["./src/index.ts"],
    compile: { target: config.target as any, outfile: `${config.outDir}/${config.outFile}` },
  });
  if (result.success) {
    console.log(`Built ${config.outDir}/${config.outFile}`);
  } else {
    console.error("Build failed");
    for (const log of result.logs) {
      console.error(log.message);
    }
  }
}

console.log("Build complete");
