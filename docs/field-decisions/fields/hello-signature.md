# Field Review: hello-signature

## Review state

| Item | Value |
| --- | --- |
| Decision track | `MESSAGE-FIELD` |
| Decision ID | `FLD-hello-signature` |
| Decision status | `DECIDED` |
| Definition status | `SPECIFIED` |
| Candidate layer | `Transport Body` |
| Observer set | `Endpoint and Station` |
| Existing authority | `FIELD-REGISTRY.md` |

## Question

Does the mailbox transport need this exact named wire field, and what value,
placement, visibility, and trust boundary apply?

## Role in communication

Ed25519 signature over "cordinary-mailbox-hello-v1" ‖ nonce; the first valid HELLO binds the device key, later HELLOs must match.

## Contribution to the Protocol Line goal

Authenticates mailbox ownership per connection without exposing Endpoint identity material.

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
