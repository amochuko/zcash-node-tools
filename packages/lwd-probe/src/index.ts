import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import path from "node:path";
import perfHook from "node:perf_hooks";

const PROTO_PATH = path.join(
  __dirname,
  "..",
  "proto",
  "lightwallet-protocol",
  "walletrpc",
  "service.proto",
);

type GetLatestBlockReponse = {
  height: number | string;
};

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
): Promise<LwdProbeResult> {
  const timeoutMs = opts?.timeoutMs ?? 5_000;

  console.log("========================================");
  console.log("Starting lightwalletd probe...");
  console.log(
    `Probing lightwalletd at ${endpoint} with timeout ${timeoutMs}ms`,
  );

  try {
    const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
      keepCase: true,
      longs: String,
      enums: String,
      defaults: true,
      oneofs: true,
    });

    const proto = grpc.loadPackageDefinition(packageDefinition) as any;

    if (!proto.cash?.z?.wallet.sdk.rpc.CompactTxStreamer) {
      return {
        ok: false,
        endpoint,
        error: "Invalid Lightwalletd proto definition",
      };
    }

    const Client = proto.cash.z.wallet.sdk.rpc.CompactTxStreamer;
    const client = new Client(endpoint, grpc.credentials.createInsecure());

    const start = perfHook.performance.now();

    const response: GetLatestBlockReponse = await new Promise(
      (resolve, reject) => {
        const deadline = new Date(Date.now() + timeoutMs);

        client.GetLatestBlock(
          {},
          { deadline },
          (err: grpc.ServiceError | null, res: GetLatestBlockReponse) => {
            if (err) {
              reject(err);
            } else {
              resolve(res);
            }
          },
        );
      },
    );

    const height =
      typeof response.height === "string"
        ? parseInt(response.height, 10)
        : response.height;

    if (!Number.isFinite(height)) {
      return {
        ok: false,
        endpoint,
        error: "Invalid height returned by lightwalletd",
      };
    }

    return {
      ok: true,
      endpoint,
      height,
      grpc: {
        tls: false,
        latencyMs: Math.round(perfHook.performance.now() - start),
      },
    };
  } catch (err) {
    return {
      ok: false,
      endpoint,
      error: (err as Error).message ?? String(err),
    };
  }
}
