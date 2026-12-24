# Field Review: Delivery Handle

## Review state

| Item | Value |
| --- | --- |
| Decision track | `MESSAGE-FIELD` |
| Decision ID | `FLD-delivery-handle` |
| Decision status | `DECIDED` |
| Definition status | `SPECIFIED` |
| Candidate spellings | `mailboxId`, `deliveryHandle`, push resource, request target |
| Candidate layer | Mailbox Transport SEND/DELIVER label-2 field and protected Route |
| Observer set | Sender Endpoint, Station, receiving Endpoint's transport client |
| Existing authority | [Canonical Field Registry](../../../spec/FIELD-REGISTRY.md); this record explains the decision and is not a second field specification. |
| Authority targets | The Mailbox Transport registry, frame schemas, corpus, and complete Protocol Line manifest |
| Predecessor or successor | None |
| Current conclusion | Asynchronous and first-contact Station routing use one opaque 32-byte Delivery Handle, `mailboxId(16) ‖ endpointTag(16)`, carried as the label-2 `bstr` field of SEND and DELIVER; the Endpoint mints it locally from the mailbox id learned in READY, the Station routes by the mailbox-id half only, and a Route projection covers the exact handle under the Station's bounded service signature. It never becomes a request-body `mailboxId`, an independent invitation token, or Endpoint identity. |

## Question

What minimum opaque value lets a Station route a packet without learning or
asserting Endpoint identity?

## Role in communication

The sender presents a routing capability whose mailbox-id half selects the
destination mailbox. The Station routes only on that half and returns the
endpoint-tag half verbatim in DELIVER. The receiving Endpoint must not treat
successful routing as proof of peer identity.

## Contribution to the Protocol Line goal

Provides a short-lived opaque routing capability that keeps Endpoint identity
and message meaning separate from Station addressing.

## Field model and trade-offs

| Dimension | Assessment |
| --- | --- |
| Security | Must authorize only bounded routing and must not authenticate an Endpoint. Bearer capability theft is a direct risk. |
| Privacy and metadata | Equality, reuse duration, Station scope, and colluding-Station visibility dominate the metadata cost. |
| Interoperability | Exact entropy, encoding, comparison, and expiry rules are needed if Cordinary owns the value. |
| Implementation complexity | Transport-target carriage is simpler than duplicating route data inside the packet. |
| CPU, memory, and wire cost | Small, but Station indexes and abuse controls must remain implementation-local. |
| Evolution and downgrade | Stable handles become difficult to retire; rotation must not silently change Endpoint identity. |

## Necessity proof

| Test | Finding |
| --- | --- |
| Required action | Select the Station-local destination for asynchronous or multiplexed delivery. |
| Removal consequence | Delivery is impossible unless the connection or another carrier context already selects the destination. |
| Derivation | It cannot be derived from protected content without giving the Station decryption authority. |
| Lower-layer carrier | A connection binding, credential context, or framed carrier field can carry it. |
| Protected placement | Endpoint identity and recipient binding must remain inside endpoint-authenticated protection. |
| Duplicate-authority risk | A body field plus request-target value can disagree and create route confusion. |

## Value model

The semantic value is one 32-octet `bstr` composed of
`mailboxId(16) ‖ endpointTag(16)`, carried as label `2` of the SEND and
DELIVER deterministic-CBOR frame maps. The Endpoint mints handles locally
from the mailbox id learned in READY; no reservation operation exists. The
Station routes only by the mailbox-id half and returns the endpoint-tag half
verbatim in DELIVER. A first-contact specialization is
purpose-scoped, short-lived, single-use, and authorizes only one bounded
routing attempt; it does not authenticate either Endpoint or the invitation.
A Station-issued route service statement, signed offline alongside the
admission credential, commits the exact affiliation commitment, handle,
Transport Profile, descriptor, and
`serviceUntil` value. The Endpoint-wide Affiliation Update selects the
Station; the Route Update only supplies private paths under that exact state.
The Station never signs `endpointIdentityRef` for this purpose. Mailbox
Transport v1 makes the handle Station-scoped, bounds the asynchronous route by
signed `serviceUntil`, stores each packet permanently until ACK or
revocation, replays unacknowledged deliveries on reconnect, and
rejects unknown, malformed, superseded, or revoked-mailbox use.
Human-readable names, domains, user IDs, device IDs, and implementation
database keys are not acceptable substitutes.

## Alternatives

- Capability URI or framed carrier field supplied by the Transport Profile.
- Connection-bound destination with no per-packet field.
- Short-lived opaque value when the carrier cannot route otherwise.
- A naked stable mailbox/account identifier, rejected as the privacy baseline
  because it increases linkability and can be mistaken for Endpoint identity;
  the admitted handle instead pairs a random opaque mailbox id with an
  endpoint-chosen tag.

## Comparative evidence, never authority

External material below is bounded comparison or risk evidence only. It
cannot establish this field's necessity, name, placement, semantics, trust,
or lifecycle; every resulting decision remains wholly Cordinary-owned.

- Web Push routes
  through capability URLs and requires substantial random entropy in those
  URLs. The routing value is not inside the encrypted message body.
- Matrix room and user identifiers enable rich
  server-side routing and state,
  but their stable, homeserver-visible semantics conflict with Cordinary's
  minimized Station role.
- MLS uses an untrusted Delivery Service, but group
  identifiers and group
  semantics do not directly solve pairwise opaque routing.

## Decision history

After its admission evidence closed and the record reached `READY`, the bounded placement decision was approved: the
Delivery Handle is necessary for asynchronous Station routing, is carried as a
framed Transport Profile field, and is not duplicated as `mailboxId` in
a structured request body. The selected placement minimizes duplicate authority and keeps
route selection separate from Endpoint identity. The later portable
Station-affiliation decision added a Station signature and service expiry around
the Route projection without changing the Delivery Handle into an identity or
availability guarantee.

Mailbox Transport v1 closes the 32-octet `mailboxId ‖ endpointTag`
composition, endpoint-local minting from the READY-learned mailbox id, Station
routing by the mailbox-id half, verbatim tag return in DELIVER, first-contact
single-use redemption, permanent storage until ACK or revocation, reconnect
redelivery, and invalid-input rules. The
rejected independent first-contact token alternative is recorded in
[`FLD-first-contact-token`](first-contact-token.md).

## Definition evidence

The definition status is `SPECIFIED`. The Canonical Field Registry and linked machine-readable authorities close this record’s exact active semantics.
