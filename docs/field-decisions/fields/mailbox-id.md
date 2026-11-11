# Field Review: mailbox-id

## Review state

| Item | Value |
| --- | --- |
| Decision track | `MESSAGE-FIELD` |
| Decision ID | `FLD-mailbox-id` |
| Decision status | `DECIDED` |
| Definition status | `SPECIFIED` |
| Candidate layer | `Transport Body` |
| Observer set | `Endpoint and Station` |
| Existing authority | `FIELD-REGISTRY.md` |

## Question

Does the mailbox transport need this exact named wire field, and what value,
placement, visibility, and trust boundary apply?

## Role in communication

Random 16-byte mailbox identity bound by the station admission credential and returned in READY; the Station routes every SEND and DELIVER by it.

## Contribution to the Protocol Line goal

Gives each mailbox a stable opaque identity so binding and routing never require Endpoint identity.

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
