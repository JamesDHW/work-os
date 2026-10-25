import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { execFile } from "child_process";
import { randomBytes } from "crypto";
import { mkdtemp, readFile, writeFile } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";
import { createSecureContext, type SecureContext } from "tls";

import { createCertificateCache, type HostCertificate } from "./certificateCache.state.ts";
import { CA_CERTIFICATE_DAYS, CA_CONFIG, HOST_PATTERN, LEAF_CERTIFICATE_DAYS, OPENSSL_TIMEOUT_MILLISECONDS } from "./gateway.constants.ts";

export type CertificateAuthority = {
  readonly canInspectTls: boolean;
  /** Why HTTPS cannot be inspected; null when it can. */
  readonly reason: string | null;
  /** PEM for run containers to trust; null when the gateway cannot mint certificates. */
  readonly certificate: string | null;
  readonly secureContextFor: (host: string) => Promise<SecureContext | WorkOsError>;
  /** The same certificate as PEM, for a server that is not a secure context (tests). */
  readonly certificateFor: (host: string) => Promise<HostCertificate | WorkOsError>;
};



const runOpenssl = async (args: readonly string[]): Promise<WorkOsError | undefined> => {
  const outcome = await tryCatchAsync(
    async () =>
      new Promise<undefined>((resolve, reject) => {
        execFile("openssl", [...args], { timeout: OPENSSL_TIMEOUT_MILLISECONDS }, (error) => (error === null ? resolve(undefined) : reject(error)));
      }),
  );
  return outcome instanceof WorkOsError ? outcome : undefined;
};

const unavailable = (reason: string): CertificateAuthority => ({
  canInspectTls: false,
  reason,
  certificate: null,
  secureContextFor: async () => new WorkOsError(reason),
  certificateFor: async () => new WorkOsError(reason),
});

const leafExtensions = (host: string): string => {
  const name = /^\d{1,3}(\.\d{1,3}){3}$/u.test(host) ? `IP:${host}` : `DNS:${host}`;
  return [`subjectAltName = ${name}`, "basicConstraints = CA:FALSE", "keyUsage = critical,digitalSignature,keyEncipherment", "extendedKeyUsage = serverAuth", ""].join("\n");
};

/**
 * A certificate authority made with `openssl` when the gateway starts, so it can decrypt HTTPS for runs that allow it
 * (D69). One leaf key serves every host; certificates are minted per host on first use and kept. Without `openssl`
 * the gateway still works and still masks plain HTTP; it says why it cannot inspect HTTPS.
 */
export const createCertificateAuthority = async (): Promise<CertificateAuthority> => {
  const directory = await tryCatchAsync(() => mkdtemp(join(tmpdir(), "work-os-egress-ca-")));
  if (directory instanceof WorkOsError) return unavailable(`No folder for certificates: ${directory.message}`);

  const paths = { config: join(directory, "ca.cnf"), key: join(directory, "ca.key"), certificate: join(directory, "ca.pem"), leafKey: join(directory, "leaf.key") };
  const configured = await tryCatchAsync(() => writeFile(paths.config, CA_CONFIG));
  if (configured instanceof WorkOsError) return unavailable(configured.message);
  const days = String(CA_CERTIFICATE_DAYS);
  const created = await runOpenssl(["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", paths.key, "-out", paths.certificate, "-days", days, "-config", paths.config, "-extensions", "ca"]);
  if (created instanceof WorkOsError) return unavailable(`openssl could not create a certificate authority: ${created.message}`);
  const leafKey = await runOpenssl(["genrsa", "-out", paths.leafKey, "2048"]);
  if (leafKey instanceof WorkOsError) return unavailable(`openssl could not create a key: ${leafKey.message}`);

  const [certificate, key] = await Promise.all([readFile(paths.certificate, "utf8"), readFile(paths.leafKey, "utf8")]);
  const contexts = createCertificateCache();

  const mint = async (host: string): Promise<HostCertificate | WorkOsError> => {
    if (!HOST_PATTERN.test(host)) return new WorkOsError(`Will not mint a certificate for "${host}".`);
    const file = (extension: string): string => join(directory, `${host}.${extension}`);
    const written = await tryCatchAsync(() => writeFile(file("ext"), leafExtensions(host)));
    if (written instanceof WorkOsError) return written;
    const request = await runOpenssl(["req", "-new", "-key", paths.leafKey, "-subj", `/CN=${host}`, "-out", file("csr")]);
    if (request instanceof WorkOsError) return request;
    const serial = `0x${randomBytes(16).toString("hex")}`;
    const signed = await runOpenssl(["x509", "-req", "-in", file("csr"), "-CA", paths.certificate, "-CAkey", paths.key, "-set_serial", serial, "-days", String(LEAF_CERTIFICATE_DAYS), "-extfile", file("ext"), "-out", file("pem")]);
    if (signed instanceof WorkOsError) return signed;

    const leaf = await tryCatchAsync(() => readFile(file("pem"), "utf8"));
    return leaf instanceof WorkOsError ? leaf : { key, cert: `${leaf}${certificate}` };
  };

  return {
    canInspectTls: true,
    reason: null,
    certificate,
    secureContextFor: async (host) => {
      const minted = await contexts.ensure(host, mint);
      return minted instanceof WorkOsError ? minted : createSecureContext(minted);
    },
    certificateFor: async (host) => contexts.ensure(host, mint),
  };
};
