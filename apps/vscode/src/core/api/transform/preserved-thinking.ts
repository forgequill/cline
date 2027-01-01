import type { ClineAssistantContent, ClineStorageMessage } from "@/shared/messages/content"
import type { ApiStreamChunk } from "./stream"

export const THINKING_BINDING_BETA = "thinking-binding-controls-2026-08-01"

/** Never replay unsigned, reconstructed, or foreign-provider reasoning. Retain
 * text and tool history; the binding beta handles deliberate prefix edits. */
export function preparePreservedThinkingHistory(messages: ClineStorageMessage[], provider: string): ClineStorageMessage[] {
	return messages.flatMap((message) => {
		if (typeof message.content === "string") {
			return [message]
		}
		const exact = message.preservedThinking === true && message.modelInfo?.providerId === provider
		const content = message.content.filter((block) => {
			if (block.type === "thinking") {
				return exact && !!block.signature
			}
			if (block.type === "redacted_thinking") {
				return exact && !!block.data
			}
			return true
		})
		return content.length ? [{ ...message, content }] : []
	})
}

/** Complete blocks are sent to history before presenting text or invoking a
 * tool. This prevents the task's early tool interruption from losing the
 * signature, and keeps history independent of the UI reasoning accumulator. */
export function* emitPreservedBlock(block: ClineAssistantContent): Generator<ApiStreamChunk> {
	yield { type: "preserved_assistant_block", block }
	switch (block.type) {
		case "thinking":
			yield { type: "reasoning", reasoning: block.thinking, signature: block.signature }
			break
		case "redacted_thinking":
			yield { type: "reasoning", reasoning: "[Redacted thinking block]" }
			break
		case "text":
			yield { type: "text", text: block.text }
			break
		case "tool_use":
			yield {
				type: "tool_calls",
				tool_call: {
					call_id: block.id,
					function: { id: block.id, name: block.name, arguments: JSON.stringify(block.input) },
				},
			}
			break
	}
}
