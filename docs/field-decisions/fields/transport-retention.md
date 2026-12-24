# Field Review: Transport Retention Request

## Review state

| Item | Value |
| --- | --- |
| Decision track | `MESSAGE-FIELD` |
| Decision ID | `FLD-transport-retention` |
| Decision status | `REJECTED` |
| Definition status | `NOT-SPECIFIED` |
| Candidate spellings | relative TTL, `retentionSeconds`, coarse retention class, no request |
| Candidate layer | Transport Profile parameter |
| Observer set | Sending Endpoint and Station |
| Existing authority | [Canonical Field Registry](../../../spec/FIELD-REGISTRY.md); this record explains the exclusion decision and is not a second field specification. |
| Authority targets | Mailbox Transport v1 permanent-storage semantics, corpus, and complete Protocol Line manifest |
| Predecessor or successor | Split from [`FLD-retention`](retention.md), which excludes absolute `expiresAt` |
| Current conclusion | Sender-supplied per-packet TTL, retention duration, and retention class are rejected; permanent mailbox storage until ACK or revocation applies to every accepted packet. |

## Question

Must the mandatory Transport Profile accept a sender-provided bounded relative
retention request for offline store-and-forward, or should permanent Station
storage apply to every accepted packet?

## Role in communication

The rejected field would have let a sender request an upper bound on one
delivery attempt. The profile's permanent storage supplies the interoperable
behavior without message-specific metadata. A malicious Station may still
discard early or retain copied bytes longer; neither the rejected field nor
permanent storage can prove deletion, Endpoint freshness, replay rejection,
receipt, or delivery.

## Contribution to the Protocol Line goal

Station-owned permanent storage removes sender-selected retention
metadata and keeps offline carriage deterministic.

## Field model and trade-offs

| Dimension | Assessment |
| --- | --- |
| Security | Permanent storage remains transport-only and cannot become freshness, replay, deletion, or delivery evidence. |
| Privacy and metadata | No message-specific retention value is exposed; retained packets leave only through recipient ACK or revocation. |
| Interoperability | One permanent-storage rule avoids unit, zero, omission, overflow, and unsupported-value variation. |
| Implementation complexity | Removing the field eliminates parsing and per-packet policy branches; permanent-queue behavior remains. |
| CPU, memory, and wire cost | No field cost; Station queue and storage cost remains local and potentially large. |
| Evolution and downgrade | The storage rule changes only with a new Transport Profile version and cannot be silently weakened after acceptance. |

## Necessity proof

| Test | Finding |
| --- | --- |
| Required action | No required interoperable action needs sender-selected lifetime; mandatory offline delivery needs only permanent Station storage. |
| Field-level necessity | Failed: permanent mailbox storage completes store-and-forward without a request field. |
| Removal consequence | Permanent storage still supports offline delivery, but the sender cannot request a portable per-packet upper delivery-attempt bound. |
| Existing-field evidence | Current `expiresAt` presence proves only current Candidate shape and supplies no retention-parameter necessity. |
| Derivation | A Station can derive age from its local receipt time but cannot derive sender intent. |
| Lower-layer carrier | A Transport Profile parameter could carry the request, but carrier availability does not establish necessity. |
| Existing carrier | Protected Endpoint freshness cannot substitute because the Station cannot read it; permanent Station storage supplies the Station obligation without sender control. |
| Protected placement | Endpoint freshness remains separately protected; no Station-visible retention request is required. |
| Duplicate-authority risk | Relative request, Station policy, and protected freshness must have distinct names and precedence. |

## Value model

No per-packet value model is admitted. Mailbox Transport v1 stores every
accepted packet permanently until the recipient's ACK or mailbox revocation
and forbids `senderRetentionInput`. Absolute time is independently excluded by
`FLD-retention`; the storage rule is Profile authority rather than a message
field.

## Visibility and trust

No sender retention value is exposed. Every accepted packet receives the same
permanent storage, reducing message-specific correlation. A malicious Station can
still suppress, drop, replay, or ignore a packet, or retain a copy beyond ACK.
Endpoints cannot treat the storage rule as security or deletion evidence.

## Alternatives

- No parameter; the Transport Profile stores every accepted packet permanently
  until ACK or revocation. **Selected.**
- One bounded relative duration in the Transport Profile.
- A small closed set of coarse retention classes.
- Endpoint-protected expiry used only for Endpoint acceptance, which does not
  instruct Station cleanup.

## Comparative evidence, never authority

External material below is bounded comparison or risk evidence only. It
cannot establish this field's necessity, name, placement, semantics, trust,
or lifecycle; every resulting decision remains wholly Cordinary-owned.

- Web Push supplies comparison evidence for a
  relative TTL. Cordinary rejects that per-message control because one fixed
  profile window satisfies the required action with less visible metadata.
- HTTP supplies only carrier vocabulary; Cordinary
  must define any retention parameter itself.
- Matrix server timestamps and event age do not
  satisfy the Endpoint-authoritative trust boundary.

## Decision history

The objective admission failure permitted rejection from `OPEN`; the decision rejected the sender-supplied retention field. Permanent
mailbox storage supports mandatory offline store-and-forward without a
per-message value, while Endpoint-protected acceptance time handles endpoint
freshness independently. A Station releases stored packets only on recipient
ACK or its own local revocation act. The rejected field would add metadata and
duplicate lifetime semantics without enabling a required interoperable
action.

## Definition evidence

The definition status is `NOT-SPECIFIED`. This historical record supplies no active normative definition; any successor or replacement owns its complete definition independently.
