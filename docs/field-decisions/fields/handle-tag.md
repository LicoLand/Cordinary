# Field Review: handle-tag

## Review state

| Item | Value |
| --- | --- |
| Decision track | `MESSAGE-FIELD` |
| Decision ID | `FLD-handle-tag` |
| Decision status | `DECIDED` |
| Definition status | `SPECIFIED` |
| Candidate layer | `Transport Body` |
| Observer set | `Endpoint and Station` |
| Existing authority | `FIELD-REGISTRY.md` |

## Question

Does the mailbox transport need this exact named wire field, and what value,
placement, visibility, and trust boundary apply?

## Role in communication

Endpoint-chosen 16-byte tag half of the Delivery Handle, returned verbatim in DELIVER so the endpoint routes to the right session.

## Contribution to the Protocol Line goal

Lets the endpoint route a delivered packet to the right session without exposing session structure to the Station.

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
