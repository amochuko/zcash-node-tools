import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import path from "node:path";
import perfHook from "node:perf_hooks";
import { rpc } from "./utils";

const PROTO_PATH = path.join(
  __dirname,
  "..",
  "proto",
  "lightwallet-protocol",
  "walletrpc",
  "service.proto",
);

type GetLightWalletDReponse = {
  version: string;
  vendor: string;
  taddrSupport: boolean;
  chainName: string;
  saplingActivationHeight: string;
  consensusBranchId: string;
  blockHeight: string;
  gitCommit: string;
  branch: string;
  buildDate: string;
  buildUser: string;
  estimatedHeight: string;
  zcashdBuild: string;
  zcashdSubversion: string;
  donationAddress: string;
  upgradeName: string;
  upgradeHeight: string;
  lightwalletProtocolVersion: string;
};

export type LwdProbeResult = {
  ok: boolean;
  endpoint: string;
  network?: "mainnet" | "testnet";
  height?: number;
  lag?: number;
  version?: string;
  serverTime?: string;
  vendor?: string;
  zcashdSubversion?: string;
  donationAddress?: string;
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

    const getLightdInfo = rpc<GetLightWalletDReponse>({
      client,
      method: "GetLightdInfo",
      params: {},
      timeoutMs,
    });

    const getBlockInfo = getLightdInfo.then((info) =>
      rpc<{
        vtx: any[];
        height: string;
        time: number;
        [index: string]: any;
      }>({
        client,
        method: "GetBlock",
        params: {
          height: BigInt(info.blockHeight),
        },
        timeoutMs,
      }),
    );

    const [lightdInfo, blockInfo] = await Promise.all([
      getLightdInfo,
      getBlockInfo,
    ]);

    const height =
      typeof blockInfo.height === "string"
        ? parseInt(blockInfo.height, 10)
        : blockInfo.height;

    if (!Number.isFinite(height)) {
      return {
        ok: false,
        endpoint,
        error: "Invalid height returned by lightwalletd",
      };
    }

    const date = new Date(blockInfo.time * 1_000);

    return {
      ok: true,
      endpoint,
      version: lightdInfo.version,
      serverTime: date.toString(),
      vendor: lightdInfo.vendor,
      zcashdSubversion: lightdInfo.zcashdSubversion,
      height,
      network: lightdInfo.chainName === "main" ? "mainnet" : "testnet",
      donationAddress: lightdInfo.donationAddress,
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
