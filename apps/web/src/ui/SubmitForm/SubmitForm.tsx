import type { FC, FormEvent, ReactNode } from "react";

export type SubmitFormProps = {
  /** The one primary action: its button is `type="submit"`, so Enter in a field runs it (when it is enabled). */
  readonly onSubmit: () => void;
  readonly children: ReactNode;
};

/** A dialog's fields with Enter as the primary action, as a native form does it. */
export const SubmitForm: FC<SubmitFormProps> = ({ onSubmit, children }) => {
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    onSubmit();
  };
  return <form onSubmit={handleSubmit}>{children}</form>;
};
