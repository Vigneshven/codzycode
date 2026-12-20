import { tool } from "ai";
import z from "zod";

const MAX_OUTPUT = 20_000;
const DEFAULT_TIMEOUT = 30_000;

export function createBashTool(cwd: string) {
  return tool({
    description:
      "Execute a shell command in the project directory. Use this for running tests,builds, git operations, package installs, and any other shell commands.",
    inputSchema: z.object({
      command: z.string().describe("The shell command to execute"),
      timeout: z
        .number()
        .describe("Timeout in milliseconds (default: 30000)")
        .default(DEFAULT_TIMEOUT),
    }),
    execute: async ({ command, timeout }) => {
      const effectiveTimeout =
        typeof timeout === "number" && timeout > 0 ? timeout : DEFAULT_TIMEOUT;

      let timedOut = false;
      let timer: ReturnType<typeof setTimeout> | undefined;

      const truncate = (text: string) =>
        text.length > MAX_OUTPUT
          ? `${text.slice(0, MAX_OUTPUT)}\n... (truncated, ${text.length} total chars)`
          : text;

      try {
        const proc = Bun.spawn(["bash", "-c", command], {
          cwd,
          stdout: "pipe",
          stderr: "pipe",
          env: { ...process.env, TERM: "dumb" },
        });

        timer = setTimeout(() => {
          timedOut = true;
          proc.kill("SIGTERM");
          setTimeout(() => {
            if (proc.exitCode === null) {
              proc.kill("SIGKILL");
            }
          }, 2_000).unref?.();
        }, effectiveTimeout);

        const [stdout, stderr, exitCode] = await Promise.all([
          proc.stdout ? new Response(proc.stdout).text() : Promise.resolve(""),
          proc.stderr ? new Response(proc.stderr).text() : Promise.resolve(""),
          proc.exited,
        ]);

        return {
          stdout: truncate(stdout),
          stderr: truncate(stderr),
          exitCode,
          timedOut,
          ...(timedOut
            ? { error: `Command timed out after ${effectiveTimeout}ms` }
            : {}),
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          stdout: "",
          stderr: "",
          exitCode: 1,
          timedOut,
          error: `Failed to execute command: ${message}`,
        };
      } finally {
        if (timer !== undefined) {
          clearTimeout(timer);
        }
      }
    },
  });
}
