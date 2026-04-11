type PackageManager = {
  readonly name: string;
  readonly command: string;
  readonly updateArgs: readonly string[];
  readonly admin?: boolean;
};

const PACKAGE_MANAGERS: PackageManager[] = [
  {
    name: "winget",
    command: "winget",
    updateArgs: ["update", "-ru"],
    admin: true,
  },
  {
    name: "store",
    command: "store",
    updateArgs: ["updates", "--apply"],
  },
  {
    name: "choco",
    command: "choco",
    updateArgs: ["upgrade", "all", "-y"],
    admin: true,
  },
  {
    name: "scoop",
    command: "scoop",
    updateArgs: ["update", "-a"],
  },
  {
    name: "mise",
    command: "mise",
    updateArgs: ["upgrade"],
  },
  {
    name: "bun",
    command: "bun",
    updateArgs: ["self-update"],
  },
  {
    name: "npm",
    command: "npm",
    updateArgs: ["update", "-g"],
  },
  {
    name: "uv",
    command: "uv",
    updateArgs: ["self", "update"],
  },
];

function findCommandPath(program: string): string | null {
  const result = Bun.spawnSync({
    cmd: [
      "powershell",
      "-NoProfile",
      "-Command",
      `Get-Command ${program} -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source`,
    ],
  });
  if (result.exitCode === 0) {
    const path = result.stdout.toString().trim();
    return path.length > 0 ? path : null;
  }
  return null;
}

async function runUpdate(manager: PackageManager): Promise<void> {
  const cmdPath = findCommandPath(manager.command);
  if (!cmdPath) {
    console.log(`[${manager.name}] not found, skipping`);
    return;
  }

  console.log(`[${manager.name}] running update...`);
  try {
    let cmd: string[];
    if (manager.admin) {
      const args = [manager.command, ...manager.updateArgs].join(" ");
      cmd = [
        "powershell",
        "-NoProfile",
        "-Command",
        `Start-Process cmd -ArgumentList '/c ${args}' -Verb RunAs -Wait`,
      ];
    } else {
      cmd = ["cmd", "/c", manager.command, ...manager.updateArgs];
    }
    const proc = Bun.spawn({ cmd });
    const exitCode = await proc.exited;
    if (exitCode === 0) {
      console.log(`[${manager.name}] update completed successfully`);
    } else {
      const stderr = new TextDecoder().decode(proc.stderr ?? new Uint8Array());
      console.error(`[${manager.name}] update failed with exit code ${exitCode}: ${stderr}`);
    }
  } catch (err) {
    console.error(`[${manager.name}] error: ${String(err)}`);
  }
}

const updates = PACKAGE_MANAGERS.map((manager) => runUpdate(manager));
await Promise.all(updates);
console.log("All updates complete");
