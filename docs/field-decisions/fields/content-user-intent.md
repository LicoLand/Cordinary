# Field Review: User-Intent Payload

This record preserves explanation and decision history. It is not a second
specification; normative field semantics come only from the Field Registry.

## Review state

| Item | Value |
| --- | --- |
| Decision track | `MESSAGE-FIELD` |
| Decision ID | `FLD-content-user-intent` |
| Decision status | `DECIDED` |
| Definition status | `SPECIFIED` |
| Existing authority | [Field Registry](../../../spec/FIELD-REGISTRY.md) |
| Predecessor or successor | Succeeds `FLD-content`; no successor. |
| Current conclusion | Generic Message `payload` carries user-intent bytes unchanged; Cordinary parses only reserved Cordinary control Payloads and never compresses or rewrites ordinary Payload. |

## Question

Which bytes belong to user intent, and what may Cordinary do to them?

## Role in communication

The sending application supplies ordinary Payload and the receiving
application consumes it. Cordinary protects, frames, bounds, and transports
those bytes without semantic interpretation or transformation. Reserved
attachment control Payloads remain protocol-owned and strictly parsed.

## Contribution to the Protocol Line goal

Carries user-intent bytes unchanged and opaque to Cordinary while allowing only Cordinary-owned control payloads to receive protocol grammar validation.

## Field model and trade-offs

The active field is mandatory `payload: bstr[0..MAX_PAYLOAD_BYTES]`. Ordinary
application bytes are reproduced exactly after successful protection and
transport. Attachment chunks carry exact raw slices. Cordinary control content
uses the same byte-string carrier only under a reserved `contentType` and its
closed grammar. Bounds protect resources but do not grant semantic authority.

## Necessity proof

Without a byte carrier no application intent can cross the relationship.
Protocol framing cannot derive or alter those bytes, and a text conversion
would expand traffic and change identity.

## Visibility and trust

Payload remains Endpoint-protected and opaque to Stations. Cordinary does not
claim the Payload is safe, true, authorized, compressible, or meaningful.

## Alternatives

- Preserve exact bytes: selected.
- Protocol compression or rewriting: rejected as user-intent modification and
  side channel surface.
- Text armoring: rejected for expansion and extra allocation.
- Application-selected compressed bytes as Payload: permitted because the
  application, not Cordinary, owns that intent.

## Comparative evidence, never authority

External material below is bounded comparison or risk evidence only.

External evidence is unnecessary because the Cordinary-owned Payload authority
boundary is self-contained.

## Decision history

The predecessor admitted generic content bytes and also assigned Cordinary an
exact-schema interpretation. The decision renamed the field to
`payload`, made ordinary bytes explicitly user-owned, retained strict control
grammars only for Cordinary content, and retired the broader predecessor.

## Definition evidence

The definition status is `SPECIFIED`. The Canonical Field Registry and linked machine-readable authorities close this record’s exact active semantics.
