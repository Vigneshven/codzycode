import { Outlet } from "react-router";
import { DialogProvider } from "../provider/dialog";
import { KeyboardLayerProvider } from "../provider/keyboard-layer";
import { ThemeProvider } from "../provider/theme";
import { ToastProvider } from "../provider/toast";
import { ThemeRoot } from "./theme_root";

export function RootLayout() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <KeyboardLayerProvider>
          <DialogProvider>
            <ThemeRoot>
              <Outlet />
            </ThemeRoot>
          </DialogProvider>
        </KeyboardLayerProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
