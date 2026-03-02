import {
  connect,
  StringCodec,
  NatsConnection,
  Subscription,
  Msg,
  ConnectionOptions,
} from "nats";

let _nc: NatsConnection | null = null;

const sc = StringCodec();

/**
 * Optional connection options you can extend later
 */
export interface NatsClientOptions extends Partial<ConnectionOptions> {
  servers?: string | string[];
}

/**
 * ==============================
 * 1) Connect to NATS (singleton)
 * ==============================
 */
export async function getNatsConnection(
  opts: NatsClientOptions = {},
): Promise<NatsConnection> {
  if (_nc) return _nc;

  try {
    _nc = await connect({
      servers: opts.servers || "nats://localhost:4222",
      user: opts.user,
      pass: opts.pass,
      token: opts.token,
      name: opts.name,
    });

    _nc.closed().then((err) => {
      if (err) {
        console.error("NATS connection closed with error:", err);
      } else {
        console.log("NATS connection closed gracefully");
      }
      _nc = null;
    });

    console.log("✔️ Connected to NATS at", _nc.getServer());
    return _nc;
  } catch (err) {
    console.error("❌ NATS connection failed", err);
    throw err;
  }
}

/**
 * ==============================
 * 2) Publish a message
 * ==============================
 */
export async function publish<T = unknown>(
  subject: string,
  message: T,
  opts: NatsClientOptions = {},
): Promise<void> {
  const nc = await getNatsConnection(opts);

  const payload =
    typeof message === "string" ? message : JSON.stringify(message);

  nc.publish(subject, sc.encode(payload));
  console.log(`📤 Published to "${subject}"`);
}

/**
 * ==============================
 * 3) Subscribe (supports queue groups)
 * ==============================
 */
export interface SubscribeOptions extends NatsClientOptions {
  queue?: string;
}

export async function subscribe<T = unknown>(
  subject: string,
  callback: (data: T, msg: Msg) => void | Promise<void>,
  opts: SubscribeOptions = {},
): Promise<Subscription> {
  const nc = await getNatsConnection(opts);

  const sub = nc.subscribe(subject, {
    queue: opts.queue,
  });

  (async () => {
    for await (const msg of sub) {
      const decoded = sc.decode(msg.data);

      let parsed: T;
      try {
        parsed = JSON.parse(decoded);
      } catch {
        parsed = decoded as unknown as T;
      }

      await callback(parsed, msg);
    }
  })().catch(console.error);

  console.log(
    `📥 Subscribed to "${subject}"${
      opts.queue ? ` (queue: ${opts.queue})` : ""
    }`,
  );

  return sub;
}

/**
 * ==============================
 * 4) Request–Reply pattern
 * ==============================
 */
export async function request<TReq = unknown, TRes = unknown>(
  subject: string,
  message: TReq,
  opts: NatsClientOptions & { timeout?: number } = {},
): Promise<TRes> {
  const nc = await getNatsConnection(opts);

  const payload =
    typeof message === "string" ? message : JSON.stringify(message);

  try {
    const msg = await nc.request(subject, sc.encode(payload), {
      timeout: opts.timeout ?? 1000,
    });

    const decoded = sc.decode(msg.data);

    try {
      return JSON.parse(decoded) as TRes;
    } catch {
      return decoded as unknown as TRes;
    }
  } catch (err) {
    console.error("❗ NATS request timeout or error", err);
    throw err;
  }
}

/**
 * ==============================
 * 5) Close connection gracefully
 * ==============================
 */
export async function closeConnection(): Promise<void> {
  if (_nc) {
    await _nc.drain();
    _nc = null;
    console.log("🔌 NATS connection drained and closed");
  }
}
