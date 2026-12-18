import { TextAttributes } from "@opentui/core";
import { useTheme } from "../provider/theme";
import { usePromptConfig } from "../provider/promptConfig";
import { Mode } from "@codzycode/database/enums";
import { findSupportedChatModel } from "@codzycode/shared";

export function StatusBar() {
  const { mode, model } = usePromptConfig();
  const { colors } = useTheme();
  const selectedModel = findSupportedChatModel(model);
  return (
    <box flexDirection="row" gap={1}>
      <text fg={mode === Mode.PLAN ? colors.planMode : colors.primary}>
        {mode === Mode.PLAN ? "Plan" : "Build"}
      </text>
      <text attributes={TextAttributes.DIM} fg={colors.dimSeparator}>
        &gt;
      </text>
      <text>{model}</text>

      {selectedModel && (
        <>
          <text
            attributes={TextAttributes.DIM}
            fg={mode === Mode.PLAN ? colors.planMode : colors.primary}
          >
            ┃
          </text>

          <text fg={colors.primary}>{selectedModel.speciality}</text>
        </>
      )}
    </box>
  );
}
