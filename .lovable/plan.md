# Streaming Data Lineage & Freshness Monitor

## Goal
Add an embeddable, high-density monitor above the patient dashboard so analysts and auditors can verify feed provenance, schema health, freshness, and fallback status before using downstream calculations.

## What will be built
- A compact telemetry header with live, degraded, and critical state controls, explicit labels, latency, schema, source, and audit identifiers.
- A responsive left-to-right lineage view covering the reference source, ingestion stream, validation, and downstream risk/clinical engine.
- State-aware notices for stale snapshots, ingestion delays, and schema mismatches.
- A keyboard-accessible metadata drawer opened from the info button or any lineage node, with schema, ownership, classification, freshness, and payload preview details.
- Governance actions to view the ingestion log, force a demo snapshot refresh, and create a pre-populated incident ticket.
- A downstream calculation action that becomes locked during a critical schema mismatch.

## Behavior
- Simulated background telemetry updates latency and freshness without blocking the page.
- State changes update screen-reader announcements: polite for telemetry and assertive for critical outages.
- Mobile layouts stack pipeline nodes vertically; wider layouts preserve a dense horizontal flow.

## Technical details
- Implement as focused React components and demo state within the existing page.
- Reuse the existing dialog/drawer primitives and semantic design tokens; add only monitor-specific semantic status tokens where needed.
- Keep all controls at least 48px and preserve WCAG 2.2 AA contrast and non-color status cues.
- No database or external stream connection is included; telemetry and actions are realistic interactive demo behavior.

## Validation
- Check the development build and inspect the live preview at desktop and mobile widths.
- Verify state switching, keyboard node activation, drawer contents, critical lockout, and incident generation.
