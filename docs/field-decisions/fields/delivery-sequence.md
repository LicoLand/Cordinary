# Field Review: delivery-sequence

## Review state

| Item | Value |
| --- | --- |
| Decision track | `MESSAGE-FIELD` |
| Decision ID | `FLD-delivery-sequence` |
| Decision status | `DECIDED` |
| Definition status | `SPECIFIED` |
| Candidate layer | `Transport Body` |
| Observer set | `Endpoint and Station` |
| Existing authority | `FIELD-REGISTRY.md` |

## Question

Does the mailbox transport need this exact named wire field, and what value,
placement, visibility, and trust boundary apply?

## Role in communication

Mailbox-ordered uint on DELIVER naming the stored packet; the recipient's ACK deletes that row.

## Contribution to the Protocol Line goal

Orders stored deliveries and binds each acknowledgement to exactly one stored packet.

## Visibility and trust

The Station observes the value as a routing and protocol element only; it
carries no Endpoint identity, no session meaning, and no plaintext. Endpoints
treat every Station-supplied copy as transport input, never as evidence.

## Decision history

Admitted in the mailbox-transport replacement; normative semantics live only
in `FIELD-REGISTRY.md` and the transport label registry.

## Definition evidence

Definition status `SPECIFIED`; the transport labels, bounds, and conformance
sources close the field's exact semantics.
