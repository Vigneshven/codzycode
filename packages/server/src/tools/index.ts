import type { Mode } from "@codzycode/database/enums";
import { createReadFileTool } from "./readFile";
import { createListDirectoryTool } from "./listDirectory";
import { createGrepTool } from "./grep";
import { createGlobTool } from "./glob";
import { createWriteFileTool } from "./writeFile";
import { createEditFileTool } from "./editFile";
import { createBashTool } from "./bash";

export function createTools(cwd: string, mode: Mode) {
  const readOnlyTools = {
    readFile: createReadFileTool(cwd),
    listDirectory: createListDirectoryTool(cwd),
    grep: createGrepTool(cwd),
    glob: createGlobTool(cwd),
  };

  if (mode === "PLAN") {
    return readOnlyTools;
  }

  return {
    ...readOnlyTools,
    writeFile: createWriteFileTool(cwd),
    editFile: createEditFileTool(cwd),
    bash: createBashTool(cwd),
  };
}
