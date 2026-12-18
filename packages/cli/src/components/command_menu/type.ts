import type { Mode } from "@codzycode/database/enums";
import type { DialogContextValue } from "../../provider/dialog";
import type { ToastContextValue } from "../../provider/toast";
import type { SupportedChatModelId } from "@codzycode/shared";

export type CommandContext = {
  exit: () => void;
  toast: ToastContextValue;
  dialog: DialogContextValue;
  navigate: (path: string) => void;
  mode: Mode;
  setMode: (mode: Mode) => void;
  setModel: (model: SupportedChatModelId) => void;
};

export type Command = {
  name: string;
  description: string;
  value: string;
  action?: (ctx: CommandContext) => void | Promise<void>;
};
