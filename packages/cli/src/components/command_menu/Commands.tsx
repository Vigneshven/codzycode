import type { Command } from "./type";

export const COMMANDS: Command[] = [
  {
    name: "new",
    description: "Start a new Conversion",
    value: "/new",
  },
  {
    name: "exit",
    description: "Exit the application",
    value: "/exit",
    action: (ctx) => {
      ctx.exit();
    },
  },
];
