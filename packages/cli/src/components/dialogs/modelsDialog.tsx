import { useCallback } from "react";
import { useDialog } from "../../provider/dialog";
import { DialogSearchList } from "../Dialog_Search_List";
import { TextAttributes } from "@opentui/core";
import type {
  SupportedChatModel,
  SupportedChatModelId,
} from "@codzycode/shared";

type ModelsDialogContentProps = {
  models: SupportedChatModel[];
  onSelectModel: (modelId: SupportedChatModelId) => void;
};

export const ModelsDialogContent = ({
  models,
  onSelectModel,
}: ModelsDialogContentProps) => {
  const dialog = useDialog();

  const handleSelect = useCallback(
    (model: SupportedChatModel) => {
      onSelectModel(model.id);
      dialog.close();
    },
    [onSelectModel, dialog],
  );

  return (
    <DialogSearchList
      items={models}
      onSelect={handleSelect}
      filterFn={(model, query) =>
        model.id.toLowerCase().includes(query.toLowerCase())
      }
      renderItem={(model, isSelected) => (
        <>
          <text selectable={false} fg={isSelected ? "black" : "white"}>
            {model.id}
          </text>
          <box flexGrow={1} />
          <text
            selectable={false}
            fg={isSelected ? "black" : undefined}
            attributes={TextAttributes.DIM}
          >
            {model.speciality}
          </text>
        </>
      )}
      getKey={(model) => model.id}
      placeholder="Search models"
      emptyText="No matching models"
    />
  );
};
