import type { FC } from "react";

import { Button } from "#web/ui/Button/Button.tsx";
import { Card } from "#web/ui/Card/Card.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";
import { MutedText } from "#web/ui/Heading/Heading.tsx";
import { Stack } from "#web/ui/Stack/Stack.tsx";
import { fileText } from "./ProjectFileEditor.css.ts";
import { useProjectFileEditor } from "./ProjectFileEditor.hook.ts";

export type ProjectFileEditorProps = {
  readonly workspaceId: string;
  readonly projectId: string;
  readonly text: string;
};

/** The raw tab: the whole of PROJECT.md, as committed to the workspace package. */
export const ProjectFileEditor: FC<ProjectFileEditorProps> = ({ workspaceId, projectId, text }) => {
  const model = useProjectFileEditor(workspaceId, projectId, text);

  return (
    <Card>
      <Stack gap="sm">
        <MutedText>The frontmatter is the project's configuration; the body is the summary each run keeps up to date. Keep the id as it is.</MutedText>
        <textarea className={fileText} aria-label="PROJECT.md" value={model.text} onChange={model.handleTextChange} spellCheck={false} />
        <ErrorNotice message={model.failure} />
        <Stack direction="row" justify="end">
          <Button tone="primary" isBusy={model.isBusy} disabled={!model.isChanged} onClick={model.handleSave}>
            Save PROJECT.md
          </Button>
        </Stack>
      </Stack>
    </Card>
  );
};
