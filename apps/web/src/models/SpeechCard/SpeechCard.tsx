import type { FC } from "react";

import type { SpeechStatus } from "#web/api/apiTypes.ts";
import { Button } from "#web/ui/Button/Button.tsx";
import { Card } from "#web/ui/Card/Card.tsx";
import { MutedText } from "#web/ui/Heading/Heading.tsx";
import { SectionLabel } from "#web/ui/SectionLabel/SectionLabel.tsx";
import { Stack } from "#web/ui/Stack/Stack.tsx";
import { describeSpeech } from "./describeSpeech.ts";
import { useSpeechCard } from "./SpeechCard.hook.ts";

export type SpeechCardProps = {
  readonly speech: SpeechStatus;
};

/** Voice input (D78): the composer's microphone, transcribed by Whisper on this server once its model is fetched. */
export const SpeechCard: FC<SpeechCardProps> = ({ speech }) => {
  const model = useSpeechCard(speech);
  const isFetching = speech.fetch.status === "fetching";

  return (
    <Card>
      <section aria-label="Voice">
        <SectionLabel>Voice</SectionLabel>
        <Stack direction="row" justify="between">
          <MutedText>{describeSpeech(speech)}</MutedText>
          {speech.isReady ? null : (
            <Button isBusy={model.isStarting || isFetching} disabled={isFetching} onClick={model.handleFetch}>
              Enable voice (one-time 80 MB download)
            </Button>
          )}
        </Stack>
      </section>
    </Card>
  );
};
