# Cordinary Mailbox Transport v1

Capability: `cordinary.mailbox-transport.v1` (lifecycle: Candidate).

The Mailbox Transport moves opaque protected packets between Endpoints
through a Store-and-forward Station over one persistent authenticated
WebSocket carrier. The Station is a permanent mailbox: an undelivered
packet never expires; it leaves storage only on the recipient's ACK or on
revocation of the mailbox.

## Carrier

`wss://<station>/v1/mailbox`, TLS 1.3 only with the cipher-suite list,
certificate rules, and no-early-data/no-renegotiation rules declared in the
transport registry's `carrier` section; HTTP/1.1 Upgrade per RFC 6455.

The upgrade request carries:

- `Sec-WebSocket-Protocol: cordinary.mailbox.v1` — the Station must echo it;
- `Authorization: Bearer <station admission credential>` — the credential
  format is Station-defined and opaque to Cordinary.

Every message is one **binary** frame holding one deterministic-CBOR
closed map: definite shortest lengths, no tags, no floats, no indefinite
lengths, no duplicate, unknown, or unordered labels, and no trailing
bytes. Label `0` is the frame type. Text frames, application-level
fragmentation beyond platform reassembly, and compression extensions
(`permessage-deflate`) are forbidden. Maximum frame:
`MAX_PACKET_BYTES + 128 = 524416` bytes.

Any malformed frame: the receiver closes with `1002` (protocol) or
`1008` (policy) and discards it; no state change.

## Frames

Client → Station:

| Frame | Map | Semantics |
| --- | --- | --- |
| HELLO | `{0:1, 1:bstr32 deviceKey, 2:bstr64 signature}` | First frame after upgrade; signature = Ed25519(deviceKey, `"cordinary-mailbox-hello-v1" ‖ nonce`) |
| SEND | `{0:2, 1:uint requestId, 2:bstr32 handle, 3:bstr packet}` | Store one protected packet toward a mailbox |
| ACK | `{0:3, 1:uint sequence}` | Delete one delivered packet |

Station → Client:

| Frame | Map | Semantics |
| --- | --- | --- |
| CHALLENGE | `{0:16, 1:bstr32 nonce}` | First frame after upgrade |
| READY | `{0:17, 1:bstr16 mailboxId}` | Device key accepted and bound |
| RESULT | `{0:18, 1:uint requestId, 2:uint outcome, ?3:uint failureClass, ?4:uint retryAfterMs}` | One per SEND; outcome 0 accepted / 1 rejected / 2 transient |
| DELIVER | `{0:19, 1:uint sequence, 2:bstr32 handle, 3:bstr packet}` | One stored packet |
| DRAINED | `{0:20}` | Nothing stored, nothing in flight |

Failure classes (closed): 0 `invalidRequest`, 1 `targetUnavailable`,
2 `packetTooLarge`, 3 `mailboxFull` (transient),
4 `internalUnavailable` (transient).

## Semantics

- **Delivery Handle (32 bytes)** = `mailboxId(16) ‖ endpointTag(16)`.
  Endpoints mint handles locally from the mailbox id learned in READY —
  there is no reservation operation. The Station routes only by mailbox
  id; the tag is opaque and returned verbatim in DELIVER so the endpoint
  can route to the right session or bootstrap.
- **Binding.** The first valid HELLO binds the device key to the mailbox
  (one write). A different device key on a bound mailbox closes `4003`.
  The admission credential's deadline bounds only the first binding;
  a bound device stays admitted until revocation.
- **Delivery** is at-least-once: the Station pushes stored packets in
  sequence order and keeps each row until ACK. An unacknowledged
  reconnect replays everything. Endpoint session replay protection
  absorbs duplicates; there is no station-side de-duplication.
- **Windows.** At most 16 un-ACKed DELIVERs and at most 16 un-RESULTed
  SENDs per connection; exceeding closes `1008`.
- **One live connection per mailbox**: a newly READY connection closes
  older ones with `4000` ("superseded").
- **DRAINED** lets one-shot clients finish without polling.
- **Keepalive**: the Station never sends Pings; clients send Ping and
  reconnect on a missing Pong.
- **RESULT accepted** means durably stored in the target mailbox.
  Connection loss before RESULT is the client-side *ambiguous* outcome —
  the sender resends on a new connection.
- `mailboxFull` is transient: nothing is dropped; the sender keeps the
  packet and retries with backoff.
- Station signals remain transport hints only: no endpoint acceptance,
  freshness, or effect evidence.

## Revocation

Revocation is a Station-local administrative act with a Station-defined
mechanism. Afterwards the Station deletes the mailbox's stored packets,
closes live connections with `4001`, and refuses the admission credential;
the same credential can never bind again.

## Close codes

| Code | Meaning |
| --- | --- |
| 1002 | malformed frame / CBOR violation |
| 1008 | state or limit violation; bad HELLO signature |
| 4000 | superseded by a new READY connection |
| 4001 | mailbox revoked |
| 4003 | device key differs from the bound key |

## Metadata budget

Visible to the Station: mailbox id, the stable per-device admission public
key from HELLO, handle tag bytes, packet lengths, frame timing, connection
activity. Hidden: plaintext, endpoint protocol identity (session
identities), session meaning. Correlation by mailbox id, tag equality, length, and
timing remains possible; anonymity and unlinkability are not claimed.
