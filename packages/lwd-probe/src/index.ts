export type LwdProbeResult = {
  ok: boolean;
  endpoint: string;
  network?: "mainnet" | "testnet";
  height?: number;
  lag?: number;
  grpc?: {
    tls: boolean;
    latencyMs: number;
  };
  error?: string;
};

export async function probeLwd(
  endpoint: string,
  opts?: { timeoutMs?: number },
):Promise<LwdProbeResult> {
  throw new Error("Not implemented yet!");
}
