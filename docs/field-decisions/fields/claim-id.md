# Field Review: Delivery Claim Identifier

This record preserves explanation and decision history. It is not a second
specification; normative field semantics come only from the Field Registry.

## Review state

| Item | Value |
| --- | --- |
| Decision track | `MESSAGE-FIELD` |
| Decision ID | `FLD-claim-id` |
| Decision status | `RETIRED` |
| Definition status | `NOT-SPECIFIED` |
| Existing authority | [`FIELD-REGISTRY.md`](../../../spec/FIELD-REGISTRY.md) |
| Predecessor or successor | Succeeded by Mailbox Transport `deliverySequence`/`ACK`; no active `claimId` exists. |
| Current conclusion | Retired: the CLAIM/SETTLE claim capability was removed with the mailbox migration; each stored DELIVER row is acknowledged by `deliverySequence` in ACK, and mailbox revocation is Station-local. |

## Question

What interoperable action requires this semantic field, and what exact value,
placement, visibility, and trust boundary apply?

## Role in communication

The claiming Endpoint returned the Station-issued claim capability during
settlement so the Station could bind the request to the bounded claim that
yielded the items.

## Contribution to the Protocol Line goal

Scopes retrieval and settlement to one bounded Station claim so unrelated
delivery work cannot be confused or combined.

## Field model and trade-offs

The value was a 32-octet unpredictable capability token. A `CLAIM` result
emitted it only with returned items; every `SETTLE` request returned it. It
had no meaning outside that one bounded delivery claim. The mailbox transport
replaced claim and settlement with per-row `deliverySequence` acknowledgement
and permanent storage until ACK or revocation.

## Visibility and trust

Only the claiming Endpoint and Station observe it. Possession authorizes only
the profile-defined settlement use and does not establish message identity,
Endpoint acceptance, or effect completion.

## Decision history

The decision admitted a claim-scoped capability to bind
settlement without exposing sender identity. This record is explanation and
history, not a second specification; normative semantics come only from
`FIELD-REGISTRY.md`.

## Definition evidence

The definition status is `NOT-SPECIFIED`. This historical record supplies no
active normative definition; the retired claim mechanism has no registry row
and any successor owns its complete definition independently.
