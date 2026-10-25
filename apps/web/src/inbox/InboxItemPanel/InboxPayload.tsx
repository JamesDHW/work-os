import type { FC } from "react";

import type { InboxItem, RunDetail } from "../../api/apiTypes.ts";
import { ChangedFiles } from "../../runs/ChangedFiles/ChangedFiles.tsx";
import { Chip } from "../../ui/Chip/Chip.tsx";
import { Field } from "../../ui/Field/Field.tsx";
import { TextArea } from "../../ui/Field/TextArea.tsx";
import { MutedText } from "../../ui/Heading/Heading.tsx";
import { Markdown } from "../../ui/Markdown/Markdown.tsx";
import { SectionLabel } from "../../ui/SectionLabel/SectionLabel.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { REPLY_FIELD_ID, STANDARD_SAVE_CAPABILITY } from "../inbox.constants.ts";
import { argumentList } from "./InboxItemPanel.css.ts";
import type { InboxItemPanelModel } from "./InboxItemPanel.hook.ts";
import { readText, readTextList } from "../readArgument.ts";
import { StandardProposal } from "../StandardProposal/StandardProposal.tsx";
import { QuestionAnswer } from "./QuestionAnswer.tsx";

export type InboxPayloadProps = {
  readonly workspaceId: string;
  readonly model: InboxItemPanelModel;
  readonly payload: InboxItem["payload"];
  readonly reviewedRun: RunDetail | null;
};

export const InboxPayload: FC<InboxPayloadProps> = ({ workspaceId, model, payload, reviewedRun }) => {
  switch (payload.kind) {
    case "question":
      return <QuestionAnswer model={model} question={payload.question} options={payload.options} allowFreeText={payload.allowFreeText} />;
    case "approval":
      return (
        <Stack>
          <Stack direction="row" gap="sm">
            <Chip isMono icon="approvals">
              {payload.capabilityId}
            </Chip>
            <Chip isMono>{payload.target}</Chip>
          </Stack>
          {payload.editableFields.map((field) => (
            <Field key={field} label={`Edit ${field}`}>
              <TextArea value={model.editedFields[field] ?? ""} onChange={model.handleFieldChange(field)} />
            </Field>
          ))}
          {payload.capabilityId === STANDARD_SAVE_CAPABILITY ? (
            <StandardProposal
              workspaceId={workspaceId}
              standardId={payload.target}
              proposedMarkdown={model.editedFields["standardMarkdown"] ?? readText(payload.arguments, "standardMarkdown")}
              hypothesis={readText(payload.arguments, "hypothesis")}
              citedObservationIds={readTextList(payload.arguments, "citedObservations")}
            />
          ) : null}
          <SectionLabel>Arguments</SectionLabel>
          <pre className={argumentList}>{JSON.stringify(payload.arguments, null, 2)}</pre>
          <CommentField model={model} placeholder="Why you reject it (optional)" />
        </Stack>
      );
    case "review":
      return (
        <Stack>
          <Markdown text={payload.summary.length > 0 ? payload.summary : "The agent gave no summary."} />
          <SectionLabel count={payload.changedFileCount}>Changed files</SectionLabel>
          {reviewedRun === null ? <MutedText>Open the run to see the changes.</MutedText> : <ChangedFiles changedFiles={reviewedRun.changedFiles} diff={reviewedRun.diff} />}
          <CommentField model={model} placeholder="What should change? Needed for a revision; optional when rejecting." />
        </Stack>
      );
    case "escalation":
      return <Markdown text={payload.reason} />;
    case "fyi":
      return <FyiPayload text={payload.text} url={payload.url} />;
    default:
      return payload satisfies never;
  }
};

type CommentFieldProps = {
  readonly model: InboxItemPanelModel;
  readonly placeholder: string;
};

const CommentField: FC<CommentFieldProps> = ({ model, placeholder }) => (
  <Field label="Comment">
    <TextArea id={REPLY_FIELD_ID} value={model.replyText} onChange={model.handleReplyChange} placeholder={placeholder} />
  </Field>
);

type FyiPayloadProps = {
  readonly text: string;
  readonly url: string | null;
};

const FyiPayload: FC<FyiPayloadProps> = ({ text, url }) => (
  <Stack>
    <Markdown text={text} />
    {url === null ? null : (
      <a href={url} target="_blank" rel="noreferrer">
        Open in the source
      </a>
    )}
  </Stack>
);
