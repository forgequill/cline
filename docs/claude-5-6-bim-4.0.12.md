# Claude 5.6 BIM backport — 4.0.12-prompt-patch.14 (draft)

Agent: ChatGPT GPT-6.2. Baseline: 72107a44bfc606fa84e6196f9534847e1d1e7022 (4.0.12-prompt-patch.13), prior to PR #28. Preserve VS Code 1.98.2 and the offline path; do not merge into the newer main line.

Both models launched Dec 21, 2026. Native context 1,000,000; max output 128,000 including thinking; images/text input, text output; native tool use, streaming, explicit caching (512-token minimum, up to 4 checkpoints; 5m and 1h TTL). No 1M beta or artificial 200K variant needed. Adaptive thinking always enabled; legacy None maps to Low, default Medium. The existing effort enum exposes Low/Medium/High/Xhigh only; Max and 1h TTL are not backported here. No default-model changes.

| BIM | Direct API ID | GovCloud inference profile ID |
|---|---|---|
| anthropic.claude-sonnet-5-6 | claude-sonnet-5-6 | us-gov.anthropic.claude-sonnet-5-6 |
| anthropic.claude-opus-5-6 | claude-opus-5-6 | us-gov.anthropic.claude-opus-5-6 |

USD/MTok list pricing: direct Sonnet 2/10/2.50/0.10, Opus 4/20/5/0.20 (input/output/5m write/read); GovCloud Sonnet 2.40/12/3/0.12, Opus 4.80/24/6/0.24. GovCloud 1h writes 4.80/9.60 (not implemented). Bedrock static catalog estimates use GovCloud list rates, not commercial AWS or negotiated rates. Standard Geo commercial rates: Sonnet 2.20/11/2.75/0.11; Opus 4.40/22/5.50/0.22. No long context surcharge.

GovCloud supports geographic cross-region inference, not global. Verify actual authorized profile via AWS CLI get-inference-profile in us-gov-west-1. Opus requires ZDR and EFS eligibility; do not modify account policies. Custom profile ARNs must be paired with the correct BIM and must remain unchanged. Do not send real workload content until approved.

## Release gate

The Claude 5.6-specific stream path now stores completed signed, empty, redacted, text and tool blocks in original wire order (before triggering a tool); Bedrock maps preserved reasoning back into Converse reasoningContent. Direct Anthropic replays the exact blocks. Legacy models remain on the existing path. Older or foreign-provider reasoning without trusted capture provenance is filtered; the documented thinking-binding-controls beta explicitly drops invalidated blocks after prefix edits. This is a runtime backport under CI validation, **not yet a qualified Worklab release**. Before release, verify the handling with authorized live GovCloud streaming, including changed prompts/tools, history truncation/condensation and model switching. Buffering complete blocks may delay UI text or thinking presentation until a content block finishes. Never fabricate signatures or silently retry failed requests using other regions/models. Confirm Plan/Act persistence, cache usage accounting, long context and real GovCloud streaming with authorized account on synthetic prompts. Do not merge/publish/deploy while these gates are outstanding.

References:
- https://platform.claude.com/docs/en/models/sonnet-5-6/overview
- https://platform.claude.com/docs/en/models/opus-5-6/overview
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-anthropic-claude-sonnet-5-6.html
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-anthropic-claude-opus-5-6.html
- https://aws.amazon.com/about-aws/whats-new/2026/12/claude-sonnet-opus-5-6-govcloud/
- https://assets.claude.com/b53f28c41b080e9544977cc2e67c482f1a137781.pdf (Dec 21, 2026 list prices)
- https://platform.claude.com/docs/en/build-with-claude/preserved-thinking
- Prior fork PRs #22, #25, #27, #31, #60 (version, models, routing, cache accounting).

- https://docs.aws.amazon.com/bedrock/latest/userguide/claude-messages-thinking-block-binding.html
