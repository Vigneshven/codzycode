import { EmptyBorder } from "./Border";
import { CommandMenu } from "./command_menu";
import { StatusBar } from "./StatusBar";
import type { KeyBinding } from "@opentui/core";

type Props = {
  onSubmit: (text: string) => void;
  disabled?: boolean;
};

export const TEXT_AREA_KEY_BINDING: KeyBinding[] = [
  { name: "return", action: "submit" },
  { name: "enter", action: "submit" },
  { name: "return", shift: true, action: "newline" },
  { name: "enter", shift: true, action: "newline" },
];

export function InputBar({ onSubmit, disabled = false }: Props) {
  return (
    <box width="100%" alignItems="center">
      <box
        border={["left"]}
        borderColor="cyan"
        width="100%"
        customBorderChars={{
          ...EmptyBorder,
          vertical: "┃",
          bottomLeft: "╵",
        }}
      >
        <box
          position="relative"
          justifyContent="center"
          paddingX={2}
          paddingY={1}
          backgroundColor="#1A1A24"
          width="100%"
          gap={1}
        >
          {true && (
            <box
              position="absolute"
              bottom="100%"
              width="100%"
              backgroundColor="#1A1A24"
              left={0}
              zIndex={10}
            >
              <CommandMenu query="" />
            </box>
          )}
          <textarea
            focused={!disabled}
            keyBindings={TEXT_AREA_KEY_BINDING}
            placeholder={`Ask anything you need...`}
          />
          <StatusBar />
        </box>
      </box>
    </box>
  );
}
