import { useEffect, useState } from "react";
import { useTheme } from "../provider/theme";

const FRAMES = [
  "▰▱▱▱▱▱▱",
  "▰▰▱▱▱▱▱",
  "▰▰▰▱▱▱▱",
  "▰▰▰▰▱▱▱",
  "▰▰▰▰▰▱▱",
  "▰▰▰▰▰▰▱",
  "▰▰▰▰▰▰▰",
  "▰▱▱▱▱▱▱",
];

const INTERVAL = 80;

export function Spinner() {
  const { colors } = useTheme();
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setFrame((f) => (f + 1) % FRAMES.length);
    }, INTERVAL);
    return () => clearInterval(id);
  }, []);

  return <text fg={colors.primary}>{FRAMES[frame]}</text>;
}
