import type { FC } from "react";

import { Button } from "../../ui/Button/Button.tsx";
import { ChoiceChip } from "../../ui/ChoiceChip/ChoiceChip.tsx";
import { TextArea } from "../../ui/Field/TextArea.tsx";
import { MutedText } from "../../ui/Heading/Heading.tsx";
import { Markdown } from "../../ui/Markdown/Markdown.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { REPLY_FIELD_ID } from "../inbox.constants.ts";
import type { InboxItemPanelModel } from "./InboxItemPanel.hook.ts";

export type QuestionAnswerProps = {
  readonly model: InboxItemPanelModel;
  readonly question: string;
  readonly options: readonly string[];
  readonly allowFreeText: boolean;
};

export const QuestionAnswer: FC<QuestionAnswerProps> = ({ model, question, options, allowFreeText }) => {
  const placeholder = options.length > 0 ? "Pick an option or write your own answer" : "Your reply";

  return (
    <Stack gap="sm">
      <Markdown text={question} />
      {options.length > 0 ? (
        <Stack direction="row" gap="sm">
          {options.map((option) => (
            <ChoiceChip key={option} isSelected={model.selectedOption === option} disabled={model.isBusy} onClick={model.handleOptionClick(option)}>
              {option}
            </ChoiceChip>
          ))}
        </Stack>
      ) : null}
      {allowFreeText ? (
        <TextArea id={REPLY_FIELD_ID} value={model.replyText} onChange={model.handleReplyChange} onKeyDown={model.handleReplyKeyDown} placeholder={placeholder} aria-label="Reply" />
      ) : (
        <MutedText>Choose one of the options.</MutedText>
      )}
      <Stack direction="row" justify="between">
        <MutedText>{allowFreeText ? "Enter sends, Shift+Enter adds a line." : ""}</MutedText>
        <Button tone="primary" disabled={!model.canSendReply} onClick={model.handleReplyClick}>
          Send
        </Button>
      </Stack>
    </Stack>
  );
};
