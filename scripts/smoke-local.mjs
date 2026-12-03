import { spawn } from "node:child_process";
import { startLocalTestServer } from "./local-test-server.mjs";

const app = await startLocalTestServer();
try {
  for (const script of ["smoke-public.mjs", "smoke-browser.mjs"]) {
    await new Promise((resolve, reject) => {
      const child = spawn(process.execPath, [`scripts/${script}`], {
        env: { ...process.env, SMOKE_ORIGIN: app.origin },
        stdio: "inherit",
      });
      child.once("error", reject);
      child.once("close", (code, signal) => {
        if (code === 0) resolve();
        else reject(new Error(`${script} failed (${signal ?? code}).`));
      });
    });
  }
} finally {
  await app.stop();
}
