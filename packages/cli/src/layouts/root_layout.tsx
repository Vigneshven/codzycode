import { Outlet } from "react-router";
import { DialogProvider } from "../provider/dialog";
import { KeyboardLayerProvider } from "../provider/keyboard-layer";
import { ThemeProvider } from "../provider/theme";
import { ToastProvider } from "../provider/toast";
import { ThemeRoot } from "./theme_root";
import { PromptConfigProvider } from "../provider/promptConfig";

export function RootLayout() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <KeyboardLayerProvider>
          <DialogProvider>
            <PromptConfigProvider>
              <ThemeRoot>
                <Outlet />
              </ThemeRoot>
            </PromptConfigProvider>
          </DialogProvider>
        </KeyboardLayerProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
