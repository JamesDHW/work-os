import { Content, Description, Overlay, Portal, Root, Title, Trigger } from "@radix-ui/react-dialog";
import type { FC, ReactNode } from "react";

import { content, dialogDescription, dialogTitle, overlay } from "./Dialog.css.ts";

export type DialogProps = {
  readonly title: string;
  readonly description?: string | undefined;
  /** Omit for a dialog opened from somewhere else (the command palette, a row action). */
  readonly trigger?: ReactNode;
  readonly isOpen: boolean;
  readonly onOpenChange: (isOpen: boolean) => void;
  readonly children: ReactNode;
};

// Radix closes on Escape and returns focus to the trigger.
export const Dialog: FC<DialogProps> = ({ isOpen, onOpenChange, trigger, title, description, children }) => (
  <Root open={isOpen} onOpenChange={onOpenChange}>
    {trigger === undefined ? null : <Trigger asChild>{trigger}</Trigger>}
    <Portal>
      <Overlay className={overlay} />
      <Content className={content} aria-describedby={undefined}>
        <Title className={dialogTitle}>{title}</Title>
        {description === undefined ? null : <Description className={dialogDescription}>{description}</Description>}
        {children}
      </Content>
    </Portal>
  </Root>
);
