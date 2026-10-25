type StatusToken = {
  /** Dots, borders and icons. */
  readonly base: string;
  /** Tinted background behind a badge or a notice. */
  readonly soft: string;
  /** Readable text on the soft background or the page. */
  readonly text: string;
};

export type Tokens = {
  readonly color: {
    readonly background: string;
    readonly surface: string;
    readonly raised: string;
    readonly hover: string;
    readonly border: string;
    readonly borderStrong: string;
    readonly text: string;
    readonly muted: string;
    readonly faint: string;
    readonly accent: string;
    readonly accentHover: string;
    readonly accentInk: string;
    readonly accentSoft: string;
    readonly focus: string;
    readonly overlay: string;
    readonly diffAdded: string;
    readonly diffRemoved: string;
  };
  readonly status: {
    readonly success: StatusToken;
    readonly warning: StatusToken;
    readonly danger: StatusToken;
    readonly info: StatusToken;
    readonly neutral: StatusToken;
  };
  readonly radius: { readonly sm: string; readonly control: string; readonly card: string; readonly full: string };
  readonly font: { readonly sans: string; readonly mono: string };
  readonly fontSize: { readonly micro: string; readonly xs: string; readonly sm: string; readonly md: string; readonly lg: string; readonly xl: string; readonly xxl: string };
  readonly fontWeight: { readonly regular: string; readonly medium: string; readonly semibold: string };
  readonly lineHeight: { readonly tight: string; readonly normal: string };
  readonly letterSpacing: { readonly label: string; readonly title: string };
  readonly space: {
    readonly xxs: string;
    readonly xs: string;
    readonly sm: string;
    readonly md: string;
    readonly lg: string;
    readonly xl: string;
    readonly xxl: string;
    readonly xxxl: string;
  };
  readonly shadow: { readonly overlay: string };
  readonly layout: {
    readonly topBar: string;
    readonly sideRail: string;
    readonly sideRailCollapsed: string;
    readonly content: string;
    readonly readable: string;
    readonly listPane: string;
    readonly subNavigation: string;
    readonly dialog: string;
    readonly palette: string;
    readonly control: string;
    readonly controlSmall: string;
    readonly dot: string;
    readonly scrollPane: string;
  };
  readonly motion: { readonly fast: string };
};
