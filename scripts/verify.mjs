import assert from "node:assert/strict";
import { once } from "node:events";
import { spawn } from "node:child_process";

async function run(command, args, env = process.env) {
  const child = spawn(command, args, { env, stdio: "inherit" });
  const [code] = await once(child, "exit");
  if (code !== 0) throw new Error(command + " " + args.join(" ") + ": " + code);
}

const npm = process.env.npm_execpath;
await run(process.execPath, [npm, "run", "build"], {
  ...process.env,
  WILL_LABS_BASE_PATH: "/",
});

const server = spawn(process.execPath, ["scripts/serve.mjs"], {
  env: { ...process.env, PORT: "4185" },
  stdio: ["ignore", "pipe", "inherit"],
});

try {
  await Promise.race([
    once(server.stdout, "data").then(([data]) => process.stdout.write(data)),
    once(server, "exit").then(() => {
      throw new Error("Servidor de teste não iniciou");
    }),
  ]);

  const base = "http://127.0.0.1:4185/";
  const home = await fetch(base);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /id="root"/);
  for (const alias of ["react", "react/", "design-system", "design-system/"]) {
    const response = await fetch(base + alias + "?source=old", {
      redirect: "manual",
    });
    assert.equal(response.status, 302);
    assert.equal(response.headers.get("location"), "/?source=old");
  }
  assert.equal((await fetch(base + "package.json")).status, 404);

  const env = { ...process.env, REACT_BASE_URL: base };
  await run(process.execPath, [npm, "test"], env);
  await run(process.execPath, [npm, "run", "test:audit"], env);
} finally {
  server.kill();
}
