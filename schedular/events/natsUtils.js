import { connect, StringCodec } from "nats";

let _nc = null;

// ==============================
// 1) Connect to NATS (singleton)
// ==============================
export async function getNatsConnection(opts = {}) {
  if (_nc) return _nc;

  try {
    _nc = await connect({
      servers: opts.servers || "nats://localhost:4222",
      user: opts.user,
      pass: opts.pass,
      token: opts.token,
      name: opts.name, // optional client name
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

// ==============================
// 2) Publish a message
// ==============================
export async function publish(subject, message, opts = {}) {
  const nc = await getNatsConnection(opts);

  const sc = StringCodec();
  const payload =
    typeof message === "string" ? message : JSON.stringify(message);

  nc.publish(subject, sc.encode(payload));
  console.log(`📤 Published to "${subject}"`);
}

// ==============================
// 3) Subscribe (simple)
// ==============================
export async function subscribe(subject, callback, opts = {}) {
  const nc = await getNatsConnection(opts);
  const sc = StringCodec();

  const sub = nc.subscribe(subject, { queue: opts.queue });
  (async () => {
    for await (const msg of sub) {
      const data = sc.decode(msg.data);
      let parsed = data;
      try {
        parsed = JSON.parse(data);
      } catch {}
      callback(parsed, msg);
    }
  })();

  console.log(`📥 Subscribed to "${subject}"`);
  return sub;
}

// ==============================
// 4) Request–Reply pattern
// ==============================
export async function request(subject, message, opts = {}) {
  const nc = await getNatsConnection(opts);
  const sc = StringCodec();
  const payload =
    typeof message === "string" ? message : JSON.stringify(message);

  try {
    const m = await nc.request(subject, sc.encode(payload), {
      timeout: opts.timeout || 1000,
    });
    const resp = sc.decode(m.data);
    return resp;
  } catch (err) {
    console.error("❗ NATS request timeout or error", err);
    throw err;
  }
}

// ==============================
// 5) Close connection
// ==============================
export async function closeConnection() {
  if (_nc) {
    await _nc.drain();
    _nc = null;
    console.log("🔌 NATS connection drained and closed");
  }
}
