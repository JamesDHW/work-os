import type { FC, TextareaHTMLAttributes } from "react";

import { code, multiline } from "./Field.css.ts";

export type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  /** Monospace, for Markdown sources, commands and payloads. */
  readonly isCode?: boolean;
};

export const TextArea: FC<TextAreaProps> = ({ isCode, ...textAreaProps }) => <textarea {...textAreaProps} className={isCode === true ? code : multiline} />;
