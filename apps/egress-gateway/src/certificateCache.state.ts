import { WorkOsError } from "@work-os/shared/WorkOsError";

/** A host's certificate (with the authority's after it) and its key, as PEM. */
export type HostCertificate = { readonly key: string; readonly cert: string };

type Minted = Promise<HostCertificate | WorkOsError>;

export type CertificateCache = {
  /** The host's certificate, minted once by the first caller; a failed mint is forgotten so the next call tries again. */
  readonly ensure: (host: string, mint: (host: string) => Minted) => Minted;
};

export const createCertificateCache = (): CertificateCache => {
  const contexts = new Map<string, Minted>();

  const mintOnce = async (host: string, mint: (host: string) => Minted): Minted => {
    const minted = await mint(host);
    if (minted instanceof WorkOsError) {
      contexts.delete(host);
    }
    return minted;
  };

  return {
    ensure: async (host, mint) => {
      const known = contexts.get(host);
      if (known !== undefined) return known;

      const minting = mintOnce(host, mint);
      contexts.set(host, minting);
      return minting;
    },
  };
};
