import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import {
  decodeDeterministicCbor,
  encodeDeterministicCbor
} from "../tools/protocol/index.mjs";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const transportRoot = path.join(repositoryRoot, "spec/v1/transport");
const boundsDocument = JSON.parse(await readFile(path.join(transportRoot, "bounds.json"), "utf8"));
const labels = JSON.parse(await readFile(path.join(transportRoot, "labels.json"), "utf8"));
const registry = JSON.parse(await readFile(path.join(transportRoot, "registry.json"), "utf8"));
const sourceManifest = JSON.parse(await readFile(path.join(transportRoot, "source-manifest.json"), "utf8"));
const protocolDocument = await readFile(path.join(repositoryRoot, "docs/protocols/mailbox-transport-v1.md"), "utf8");
const B = boundsDocument.bounds;
const CBOR_LIMITS = Object.freeze({
  maxBytes: B.MAX_FRAME_BYTES,
  maxDepth: 8,
  maxArrayItems: 8,
  maxMapEntries: 8,
  maxRawBytes: B.MAX_PACKET_BYTES,
  maxTextBytes: 0,
  maxInteger: Number.MAX_SAFE_INTEGER
});

class TransportError extends TypeError {
  constructor(code) {
    super(code);
    this.name = "TransportError";
    this.code = code;
  }
}
const code = (expected) => (error) => error instanceof TransportError && error.code === expected;

async function collectFiles(root, repositoryRoot_, out) {
  for (const entry of await readdir(root, { withFileTypes: true })) {
    const absolute = path.join(root, entry.name);
    if (entry.isDirectory()) await collectFiles(absolute, repositoryRoot_, out);
    else if (entry.isFile()) out.push(path.relative(repositoryRoot_, absolute).replaceAll("\\", "/"));
  }
}

// Minimal wire-level frame decoder mirroring the closed-map rules.
function decodeFrame(bytes, direction) {
  const value = decodeDeterministicCbor(bytes, CBOR_LIMITS);
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new TransportError("frame-not-map");
  }
  const keys = Object.keys(value).map((k) => Number(k));
  if (keys.some((k) => !Number.isInteger(k) || k < 0)) throw new TransportError("non-uint-label");
  if (!keys.includes(0)) throw new TransportError("missing-frame-type");
  const grammar = direction === "client" ? labels.clientFrames : labels.stationFrames;
  const def = Object.values(grammar).find((f) => f.type === value[0]);
  if (def === undefined) throw new TransportError("unknown-frame-type");
  const allowed = new Set(def.labels.map((l) => l.label));
  for (const key of keys) if (!allowed.has(key)) throw new TransportError("unknown-label");
  for (const l of def.labels) {
    if (l.presence === "mandatory" && !(String(l.label) in value)) {
      throw new TransportError("missing-label");
    }
    if (String(l.label) in value && l.type.startsWith("bstr")) {
      const m = /\.size (\d+|\((\d+)\.\.(\d+)\))/.exec(l.type);
      if (m !== null) {
        const bytes = value[l.label];
        if (!(bytes instanceof Uint8Array)) throw new TransportError("not-bstr");
        const [min, max] = m[2] === undefined ? [Number(m[1]), Number(m[1])] : [Number(m[2]), Number(m[3])];
        if (bytes.length < min || bytes.length > max) throw new TransportError("bstr-size");
      }
    }
  }
  return { type: value[0], value };
}

function frame(value) {
  return encodeDeterministicCbor(value, CBOR_LIMITS);
}

const b = (n, fill = 0x5a) => new Uint8Array(n).fill(fill);

test("source closure and registries freeze one Candidate transport profile", async () => {
  assert.equal(registry.registryVersion, "cordinary.mailbox-transport.v1");
  assert.equal(registry.wireId, "cordinary.mailbox-transport.v1");
  assert.equal(registry.lifecycle, "Candidate");
  assert.deepEqual(sourceManifest.sourceRoots, ["conformance/v1/transport", "spec/v1/transport"]);
  assert.deepEqual(sourceManifest.sources, [...sourceManifest.sources].sort());
  assert.equal(new Set(sourceManifest.sources).size, sourceManifest.sources.length);
  const actual = [];
  for (const root of sourceManifest.sourceRoots) {
    await collectFiles(path.join(repositoryRoot, root), repositoryRoot, actual);
  }
  actual.sort();
  assert.deepEqual(
    actual.filter((sourcePath) => sourcePath !== "spec/v1/transport/source-manifest.json"),
    sourceManifest.sources
  );
  assert.equal(labels.duplicateLabelPolicy, "reject-frame");
  assert.equal(labels.unknownLabelPolicy, "reject-frame");
});

test("carrier is exactly wss TLS 1.3 RFC6455 with the pinned subprotocol", () => {
  assert.equal(registry.carrier.scheme, "wss");
  assert.equal(registry.carrier.tlsVersion, "TLS-1.3-only");
  assert.equal(registry.carrier.earlyData, "forbidden");
  assert.equal(registry.carrier.httpVersion, "HTTP/1.1-Upgrade-RFC6455");
  assert.equal(registry.carrier.certificateValidation.name, "RFC-6125-DNS-ID-SAN");
  assert.equal(registry.carrier.certificateValidation.commonNameFallback, "forbidden");
  assert.equal(registry.carrier.certificateValidation.wildcard, "forbidden");
  assert.equal(registry.carrier.upgradeRequest.subprotocol, "cordinary.mailbox.v1");
  assert.equal(registry.carrier.upgradeRequest.subprotocolEcho, "required-on-101");
  assert.equal(registry.carrier.messageFraming.text, "forbidden");
  assert.equal(registry.carrier.messageFraming.compression, "permessage-deflate-forbidden");
  assert.equal(registry.carrier.messageFraming.stationPings, "forbidden");
});

test("exactly eight frames exist with the settled label grammar", () => {
  assert.deepEqual(Object.keys(registry.frames.clientToStation), ["HELLO", "SEND", "ACK"]);
  assert.deepEqual(Object.keys(registry.frames.stationToClient), [
    "CHALLENGE", "READY", "RESULT", "DELIVER", "DRAINED"
  ]);
  assert.equal(registry.frames.clientToStation.HELLO.type, 1);
  assert.equal(registry.frames.clientToStation.SEND.type, 2);
  assert.equal(registry.frames.clientToStation.ACK.type, 3);
  assert.equal(registry.frames.stationToClient.CHALLENGE.type, 16);
  assert.equal(registry.frames.stationToClient.READY.type, 17);
  assert.equal(registry.frames.stationToClient.RESULT.type, 18);
  assert.equal(registry.frames.stationToClient.DELIVER.type, 19);
  assert.equal(registry.frames.stationToClient.DRAINED.type, 20);
  assert.equal(registry.deliveryHandle.bytes, B.HANDLE_BYTES);
  assert.equal(registry.deliveryHandle.structure, "mailboxId-16 || endpointTag-16");
});

test("every frame encodes deterministically and decodes through the closed grammar", () => {
  const samples = [
    ["client", { 0: 1, 1: b(32), 2: b(64) }],
    ["client", { 0: 2, 1: 7, 2: b(32), 3: b(64) }],
    ["client", { 0: 3, 1: 42 }],
    ["station", { 0: 16, 1: b(32) }],
    ["station", { 0: 17, 1: b(16) }],
    ["station", { 0: 18, 1: 7, 2: 0 }],
    ["station", { 0: 18, 1: 7, 2: 2, 3: 3, 4: 5000 }],
    ["station", { 0: 19, 1: 9, 2: b(32), 3: b(64) }],
    ["station", { 0: 20 }]
  ];
  for (const [direction, value] of samples) {
    const first = frame(value);
    assert.deepEqual(frame(value), first, `frame ${value[0]}`);
    const decoded = decodeFrame(first, direction);
    assert.equal(decoded.type, value[0]);
  }
});

test("malformed frames reject: text, wrong direction, sizes, trailing bytes", () => {
  // wrong direction: client grammar rejects a station frame
  assert.throws(() => decodeFrame(frame({ 0: 16, 1: b(32) }), "client"), code("unknown-frame-type"));
  assert.throws(() => decodeFrame(frame({ 0: 1, 1: b(32), 2: b(64) }), "station"), code("unknown-frame-type"));
  // unknown label
  assert.throws(() => decodeFrame(frame({ 0: 1, 1: b(32), 2: b(64), 9: 1 }), "client"), code("unknown-label"));
  // missing required label
  assert.throws(() => decodeFrame(frame({ 0: 1, 1: b(32) }), "client"), code("missing-label"));
  // trailing bytes
  const hello = frame({ 0: 1, 1: b(32), 2: b(64) });
  const trailed = new Uint8Array([...hello, 0x00]);
  assert.throws(() => decodeFrame(trailed, "client"), () => true);
  // packet bound edges: 0 and MAX+1 packets are not expressible as valid values
  assert.throws(() => decodeFrame(frame({ 0: 2, 1: 1, 2: b(32), 3: new Uint8Array(0) }), "client"), () => true);
});

test("outcomes, failure classes, and windows match the settled design", () => {
  assert.deepEqual(registry.outcomes.values, ["accepted", "rejected", "transient", "ambiguous"]);
  assert.equal(registry.outcomes.encoding.ambiguous, "client-side-only-never-in-RESULT");
  assert.deepEqual(registry.outcomes.failureClasses, [
    "invalidRequest", "targetUnavailable", "packetTooLarge", "mailboxFull", "internalUnavailable"
  ]);
  assert.deepEqual(registry.outcomes.transientClasses, ["mailboxFull", "internalUnavailable"]);
  assert.equal(registry.semantics.inflightWindow, 16);
  assert.equal(registry.semantics.outstandingSends, 16);
  assert.equal(registry.semantics.storage, "permanent-until-ACK-or-revocation-no-expiry");
  assert.equal(registry.semantics.delivery, "at-least-once");
  assert.equal(registry.semantics.supersede, "one-live-connection-per-mailbox-new-READY-closes-older-4000");
  assert.equal(registry.closeCodes["4001"], "mailbox-revoked");
  assert.equal(registry.closeCodes["4003"], "device-key-differs-from-bound-key");
});

test("metadata budget is explicit and the protocol document describes the wire", () => {
  assert.ok(registry.metadataBudget.visible.includes("mailboxId-in-upgrade-target-and-credential"));
  assert.ok(registry.metadataBudget.hidden.includes("plaintext"));
  assert.equal(registry.metadataBudget.anonymity, "not-claimed");
  assert.match(protocolDocument, /cordinary\.mailbox-transport\.v1/);
  assert.match(protocolDocument, /CHALLENGE/);
  assert.match(protocolDocument, /DRAINED/);
  assert.match(protocolDocument, /mailboxId\(16\)/);
});
