import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { ErrorMessage } from "../components/messages/error_message";
import { SessionShell } from "../components/Session_shell";
import { UserMessage } from "../components/messages/user_message";
import { BotMessage } from "../components/messages/bot_message";

export function NewSession() {
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as { message?: string } | null;

  useEffect(() => {
    if (!state?.message) {
      navigate("/", { replace: true });
    }
  }, [state, navigate]);

  if (!state?.message) return null;

  return (
    <SessionShell onSubmit={() => {}} inputDisabled loading>
      <UserMessage message={state.message} />
      <BotMessage content="This is a sample bot response" model="opus-4-6" />
      <ErrorMessage message="This is a sample error message" />
    </SessionShell>
  );
}
