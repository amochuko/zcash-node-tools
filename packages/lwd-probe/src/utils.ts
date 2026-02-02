import * as grpc from "@grpc/grpc-js";

interface RPCParams {
  client: any;
  method: string;
  params: Record<string, any>;
  timeoutMs: number;
}

export function rpc<T>({
  client,
  method,
  params,
  timeoutMs,
}: RPCParams): Promise<T> {
  return new Promise((resolve, reject) => {
    const deadline = new Date(Date.now() + timeoutMs);

    client[method](
      params,
      { deadline },
      (err: grpc.ServiceError | null, res: any) => {
        if (err) {
          reject(err);
        } else {
          resolve(res);
        }
      },
    );
  });
}
