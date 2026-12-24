import { Mode, type ModeType } from "@codzycode/shared";
import prettyMs from "pretty-ms";
import { useTheme } from "../../provider/theme";
import { TextAttributes } from "@opentui/core";
import { EmptyBorder } from "../Border";
import type { Message } from "../../hooks/useChat";

type ClientMessagePart = Message["parts"][number];
type ToolPart = Extract<
  ClientMessagePart,
  { type: `tool-${string}` | "dynamic-tool" }
>;

type Props = {
  parts: ClientMessagePart[];
  model: string;
  mode: ModeType;
  durationMs?: number;
  streaming?: boolean;
};

function formatToolName(name: string): string {
  return name
    .replace(/[_-]+/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/^./, (c) => c.toUpperCase());
}

function isToolPart(part: ClientMessagePart): part is ToolPart {
  return part.type === "dynamic-tool" || part.type.startsWith("tool-");
}

type ToolStatus = "pending" | "success" | "error";

function toolStatus(part: ToolPart): ToolStatus {
  if (part.state === "output-error") return "error";
  if (part.state === "output-available") return "success";
  return "pending";
}

function truncate(text: string, max = 120) {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function formatToolSummary(tc: ToolPart): string {
  if (!("input" in tc) || tc.input == null) return "";
  if (typeof tc.input !== "object") return truncate(String(tc.input));

  const input = tc.input as Record<string, unknown>;
  const primary =
    (typeof input.path === "string" && input.path) ||
    (typeof input.pattern === "string" && input.pattern) ||
    (typeof input.command === "string" && input.command) ||
    (typeof input.description === "string" && input.description) ||
    "";

  return primary ? truncate(primary.replace(/\s+/g, " ").trim()) : "";
}

type PartGroup = {
  type: ClientMessagePart["type"];
  parts: ClientMessagePart[];
  key: string;
};

type TextBlock =
  | { type: "text"; value: string }
  | { type: "code"; lang?: string; value: string };

function splitTextBlocks(text: string): TextBlock[] {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: TextBlock[] = [];
  let i = 0;
  let textBuf: string[] = [];

  const flushText = () => {
    const value = textBuf.join("\n").replace(/^\n+|\n+$/g, "");
    if (value) blocks.push({ type: "text", value });
    textBuf = [];
  };

  while (i < lines.length) {
    const line = lines[i] ?? "";
    const fence = line.match(/^```([^\s`]*)\s*$/);
    if (!fence) {
      textBuf.push(line);
      i++;
      continue;
    }

    flushText();
    const lang = fence[1];
    const code: string[] = [];
    i++;
    let closed = false;
    while (i < lines.length) {
      if (/^```\s*$/.test(lines[i] ?? "")) {
        closed = true;
        i++;
        break;
      }
      code.push(lines[i] ?? "");
      i++;
    }

    blocks.push({ type: "code", lang, value: code.join("\n") });
    if (!closed) break;
  }

  flushText();
  return blocks.length ? blocks : [{ type: "text", value: text }];
}

function TextContent({ text }: { text: string }) {
  const { colors } = useTheme();
  const blocks = splitTextBlocks(text);

  return (
    <box flexDirection="column" gap={1}>
      {blocks.map((block, i) => {
        if (block.type === "code") {
          return (
            <box
              key={`code-${i}`}
              flexDirection="column"
              paddingX={1}
              backgroundColor={colors.background}
            >
              {block.lang ? (
                <text attributes={TextAttributes.DIM}>{block.lang}</text>
              ) : null}
              <text>{block.value}</text>
            </box>
          );
        }

        return (
          <box key={`text-${i}`} flexDirection="column">
            {block.value.split("\n").map((line, j) => {
              const h = line.match(/^(#{1,6})\s+(.*)$/);
              if (h) {
                return (
                  <text key={j} attributes={TextAttributes.BOLD}>
                    {h[2]}
                  </text>
                );
              }

              const bullet = line.match(/^(\s*)[-*]\s+(.*)$/);
              if (bullet) return <text key={j}>{`${bullet[1]}• ${bullet[2]}`}</text>;

              const num = line.match(/^(\s*)(\d+)\.\s+(.*)$/);
              if (num) return <text key={j}>{`${num[1]}${num[2]}. ${num[3]}`}</text>;

              return <text key={j}>{line}</text>;
            })}
          </box>
        );
      })}
    </box>
  );
}

function groupConsecutiveParts(parts: ClientMessagePart[]): PartGroup[] {
  const groups: PartGroup[] = [];

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (!part) continue;
    const lastGroup = groups[groups.length - 1];

    if (lastGroup && lastGroup.type === part.type) {
      lastGroup.parts.push(part);
    } else {
      const key = isToolPart(part)
        ? `group-tc-${part.toolCallId}`
        : `group-${part.type}-${i}`;
      groups.push({ type: part.type, parts: [part], key });
    }
  }
  return groups;
}

export function BotMessage({
  parts,
  model,
  mode,
  durationMs,
  streaming = false,
}: Props) {
  const { colors } = useTheme();
  return (
    <box width="100%" alignItems="center">
      {groupConsecutiveParts(parts).map((group, i) => (
        <box key={group.key} width="100%" paddingTop={i === 0 ? 0 : 1}>
          {group.parts.map((part, j) => {
            if (part.type === "reasoning") {
              return (
                <box
                  key={`reasoning-${j}`}
                  border={["left"]}
                  borderColor={colors.thinkingBorder}
                  customBorderChars={{
                    ...EmptyBorder,
                    vertical: "┃",
                  }}
                  width="100%"
                  paddingX={2}
                  flexDirection="column"
                >
                  <text attributes={TextAttributes.DIM}>
                    <em fg={colors.thinking}>Thinking</em>
                  </text>
                  <text attributes={TextAttributes.DIM}>
                    {part.text.trimStart()}
                  </text>
                </box>
              );
            }
            if (isToolPart(part)) {
              const toolName =
                part.type === "dynamic-tool"
                  ? part.toolName
                  : part.type.slice("tool-".length);
              const status = toolStatus(part);
              const statusIcon =
                status === "pending" ? "…" : status === "success" ? "✓" : "✗";
              const statusColor =
                status === "pending"
                  ? colors.info
                  : status === "success"
                    ? colors.success
                    : colors.error;
              const summary = formatToolSummary(part);

              return (
                <box
                  key={part.toolCallId}
                  border={["left"]}
                  borderColor={colors.thinkingBorder}
                  customBorderChars={{
                    ...EmptyBorder,
                    vertical: "┃",
                  }}
                  width="100%"
                  paddingX={2}
                  flexDirection="column"
                >
                  <text attributes={TextAttributes.DIM}>
                    <em fg={statusColor}>{statusIcon}</em>{" "}
                    <em fg={colors.info}>{formatToolName(toolName)}</em>
                    {summary ? ` ${summary}` : ""}
                  </text>
                  {part.state === "output-error" && part.errorText ? (
                    <text fg={colors.error}>
                      {truncate(part.errorText, 160)}
                    </text>
                  ) : null}
                </box>
              );
            }
            if (part.type === "text") {
              return (
                <box key={`text-${j}`} paddingX={3} width="100%">
                  <TextContent text={part.text} />
                </box>
              );
            }
            return null;
          })}
        </box>
      ))}

      <box paddingX={3} paddingY={1} gap={1} width="100%">
        <box flexDirection="row" gap={2}>
          <text fg={mode === Mode.PLAN ? colors.planMode : colors.primary}>
            ◉
          </text>
          <box flexDirection="row" gap={1}>
            <text>{mode === Mode.PLAN ? "Plan" : "Build"}</text>
            <text attributes={TextAttributes.DIM} fg={colors.dimSeparator}>
              ›
            </text>
            <text attributes={TextAttributes.DIM}>{model}</text>
            {!streaming && durationMs != null && (
              <>
                <text attributes={TextAttributes.DIM} fg={colors.dimSeparator}>
                  ›
                </text>
                <text attributes={TextAttributes.DIM}>
                  {prettyMs(durationMs)}
                </text>
              </>
            )}
          </box>
        </box>
      </box>
    </box>
  );
}
