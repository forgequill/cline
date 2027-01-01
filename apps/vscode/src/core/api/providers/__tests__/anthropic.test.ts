import { afterEach, describe, it } from "mocha"
import sinon from "sinon"
import "should"
import { anthropicModels } from "@shared/api"
import { ANTHROPIC_FAST_MODE_BETA, AnthropicHandler } from "../anthropic"

describe("AnthropicHandler", () => {
	afterEach(() => {
		sinon.restore()
	})

	const createAsyncIterable = (data: readonly unknown[] = []) => ({
		[Symbol.asyncIterator]: async function* () {
			yield* data
		},
	})

	describe("getModel", () => {
		it("should return the fast mode model when configured", () => {
			const handler = new AnthropicHandler({
				apiKey: "test-api-key",
				apiModelId: "claude-opus-4-6:fast",
			})

			const result = handler.getModel()

			result.id.should.equal("claude-opus-4-6:fast")
			result.info.should.deepEqual(anthropicModels["claude-opus-4-6:fast"])
		})

		it("should return the 1m fast mode model when configured", () => {
			const handler = new AnthropicHandler({
				apiKey: "test-api-key",
				apiModelId: "claude-opus-4-6:1m:fast",
			})

			const result = handler.getModel()

			result.id.should.equal("claude-opus-4-6:1m:fast")
			result.info.should.deepEqual(anthropicModels["claude-opus-4-6:1m:fast"])
		})

		it("should return the 4.7 model when configured", () => {
			const handler = new AnthropicHandler({
				apiKey: "test-api-key",
				apiModelId: "claude-opus-4-7",
			})

			const result = handler.getModel()

			result.id.should.equal("claude-opus-4-7")
			result.info.should.deepEqual(anthropicModels["claude-opus-4-7"])
		})

		it("should return the 4.7 1m model when configured", () => {
			const handler = new AnthropicHandler({
				apiKey: "test-api-key",
				apiModelId: "claude-opus-4-7:1m",
			})

			const result = handler.getModel()

			result.id.should.equal("claude-opus-4-7:1m")
			result.info.should.deepEqual(anthropicModels["claude-opus-4-7:1m"])
		})

		it("should return the Opus 5 model when configured", () => {
			const handler = new AnthropicHandler({
				apiKey: "test-api-key",
				apiModelId: "claude-opus-5",
			})

			const result = handler.getModel()

			result.id.should.equal("claude-opus-5")
			result.info.should.deepEqual(anthropicModels["claude-opus-5"])
		})

		it("should return the Opus 5 1m model when configured", () => {
			const handler = new AnthropicHandler({
				apiKey: "test-api-key",
				apiModelId: "claude-opus-5:1m",
			})

			const result = handler.getModel()

			result.id.should.equal("claude-opus-5:1m")
			result.info.should.deepEqual(anthropicModels["claude-opus-5:1m"])
		})

		it("should return the 4.8 model when configured", () => {
			const handler = new AnthropicHandler({
				apiKey: "test-api-key",
				apiModelId: "claude-opus-4-8",
			})

			const result = handler.getModel()

			result.id.should.equal("claude-opus-4-8")
			result.info.should.deepEqual(anthropicModels["claude-opus-4-8"])
		})

		it("should return the 4.8 1m model when configured", () => {
			const handler = new AnthropicHandler({
				apiKey: "test-api-key",
				apiModelId: "claude-opus-4-8:1m",
			})

			const result = handler.getModel()

			result.id.should.equal("claude-opus-4-8:1m")
			result.info.should.deepEqual(anthropicModels["claude-opus-4-8:1m"])
		})

		it("should return the Fable 5 model when configured", () => {
			const handler = new AnthropicHandler({
				apiKey: "test-api-key",
				apiModelId: "claude-fable-5",
			})

			const result = handler.getModel()

			result.id.should.equal("claude-fable-5")
			result.info.should.deepEqual(anthropicModels["claude-fable-5"])
		})

		it("should return the Fable 5 1m model when configured", () => {
			const handler = new AnthropicHandler({
				apiKey: "test-api-key",
				apiModelId: "claude-fable-5:1m",
			})

			const result = handler.getModel()

			result.id.should.equal("claude-fable-5:1m")
			result.info.should.deepEqual(anthropicModels["claude-fable-5:1m"])
		})
	})

	describe("createMessage", () => {
		it("should route fast mode requests through the beta messages API", async () => {
			const handler = new AnthropicHandler({
				apiKey: "test-api-key",
				apiModelId: "claude-opus-4-6:fast",
			})

			const standardCreate = sinon.stub().resolves(createAsyncIterable())
			const betaCreate = sinon.stub().callsFake(function (this: { _client?: object }, _params: unknown) {
				should.exist(this._client)
				return Promise.resolve(createAsyncIterable())
			})

			sinon.stub(handler as unknown as { ensureClient: () => unknown }, "ensureClient").returns({
				messages: {
					create: standardCreate,
				},
				beta: {
					messages: {
						_client: {},
						create: betaCreate,
					},
				},
			})

			for await (const _chunk of handler.createMessage("system prompt", [{ role: "user", content: "Hello" }])) {
			}

			sinon.assert.notCalled(standardCreate)
			sinon.assert.calledOnce(betaCreate)
			sinon.assert.calledWithMatch(betaCreate, {
				model: "claude-opus-4-6",
				betas: [ANTHROPIC_FAST_MODE_BETA],
				speed: "fast",
				stream: true,
			})
		})

		it("should include the 1m beta when routing 1m fast mode requests through the beta messages API", async () => {
			const handler = new AnthropicHandler({
				apiKey: "test-api-key",
				apiModelId: "claude-opus-4-6:1m:fast",
			})

			const standardCreate = sinon.stub().resolves(createAsyncIterable())
			const betaCreate = sinon.stub().callsFake(function (this: { _client?: object }, _params: unknown) {
				should.exist(this._client)
				return Promise.resolve(createAsyncIterable())
			})

			sinon.stub(handler as unknown as { ensureClient: () => unknown }, "ensureClient").returns({
				messages: {
					create: standardCreate,
				},
				beta: {
					messages: {
						_client: {},
						create: betaCreate,
					},
				},
			})

			for await (const _chunk of handler.createMessage("system prompt", [{ role: "user", content: "Hello" }])) {
			}

			sinon.assert.notCalled(standardCreate)
			sinon.assert.calledOnce(betaCreate)
			sinon.assert.calledWithMatch(betaCreate, {
				model: "claude-opus-4-6",
				betas: [ANTHROPIC_FAST_MODE_BETA, "context-1m-2025-08-07"],
				speed: "fast",
				stream: true,
			})
		})

		it("should include the 1m beta header for Claude Opus 4.7 1m requests", async () => {
			const handler = new AnthropicHandler({
				apiKey: "test-api-key",
				apiModelId: "claude-opus-4-7:1m",
				reasoningEffort: "high",
			})

			const standardCreate = sinon.stub().resolves(createAsyncIterable())

			sinon.stub(handler as unknown as { ensureClient: () => unknown }, "ensureClient").returns({
				messages: {
					create: standardCreate,
				},
				beta: {
					messages: {
						_client: {},
						create: sinon.stub().resolves(createAsyncIterable()),
					},
				},
			})

			for await (const _chunk of handler.createMessage("system prompt", [{ role: "user", content: "Hello" }])) {
			}

			sinon.assert.calledOnce(standardCreate)
			const requestBody = standardCreate.firstCall.args[0] as Record<string, any>
			const requestOptions = standardCreate.firstCall.args[1] as Record<string, any>
			requestBody.model.should.equal("claude-opus-4-7")
			requestBody.thinking.should.deepEqual({ type: "adaptive" })
			requestOptions.should.deepEqual({
				headers: {
					"anthropic-beta": "context-1m-2025-08-07",
				},
			})
		})

		for (const modelId of ["claude-sonnet-5-6", "claude-opus-5-6"]) {
			it(`uses native context and mandatory adaptive thinking for ${modelId}`, async () => {
				const handler = new AnthropicHandler({ apiKey: "test-api-key", apiModelId: modelId, reasoningEffort: "none" })
				const standardCreate = sinon.stub().resolves(createAsyncIterable())
				sinon.stub(handler as unknown as { ensureClient: () => unknown }, "ensureClient").returns({
					messages: { create: standardCreate },
				})
				for await (const _chunk of handler.createMessage("system prompt", [{ role: "user", content: "Hello" }])) {
				}
				sinon.assert.calledOnce(standardCreate)
				const requestBody = standardCreate.firstCall.args[0] as Record<string, any>
				requestBody.model.should.equal(modelId)
				requestBody.max_tokens.should.equal(128_000)
				requestBody.thinking.should.deepEqual({ type: "adaptive", block_binding: { prefix_mismatch_behavior: "drop_block" } })
				requestBody.output_config.should.deepEqual({ effort: "low" })
				standardCreate.firstCall.args[1].should.deepEqual({ headers: { "anthropic-beta": "thinking-binding-controls-2026-08-01" } })
				should(handler.getModel().info.contextWindow).equal(1_000_000)
			})
		}

		it("captures empty signed and multiple thinking blocks in original order before a tool call", async () => {
			const handler = new AnthropicHandler({ apiKey: "test-api-key", apiModelId: "claude-sonnet-5-6" })
			const wire = [
				{ type: "content_block_start", index: 0, content_block: { type: "thinking", thinking: "", signature: "" } },
				{ type: "content_block_delta", index: 0, delta: { type: "signature_delta", signature: "signature-one" } },
				{ type: "content_block_stop", index: 0 },
				{ type: "content_block_start", index: 1, content_block: { type: "text", text: "" } },
				{ type: "content_block_delta", index: 1, delta: { type: "text_delta", text: "Reading file." } },
				{ type: "content_block_stop", index: 1 },
				{ type: "content_block_start", index: 2, content_block: { type: "thinking", thinking: "", signature: "" } },
				{ type: "content_block_delta", index: 2, delta: { type: "thinking_delta", thinking: "summary" } },
				{ type: "content_block_delta", index: 2, delta: { type: "signature_delta", signature: "signature-two" } },
				{ type: "content_block_stop", index: 2 },
				{ type: "content_block_start", index: 3, content_block: { type: "tool_use", id: "call-1", name: "read_file", input: {} } },
				{ type: "content_block_delta", index: 3, delta: { type: "input_json_delta", partial_json: '{"path":' } },
				{ type: "content_block_delta", index: 3, delta: { type: "input_json_delta", partial_json: '"README.md"}' } },
				{ type: "content_block_stop", index: 3 },
			]
			const create = sinon.stub().resolves(createAsyncIterable(wire))
			sinon.stub(handler as unknown as { ensureClient: () => unknown }, "ensureClient").returns({ messages: { create } })
			const user = { role: "user" as const, content: "Read the file" }
			const results = []
			for await (const chunk of handler.createMessage("system", [user])) {
				results.push(chunk)
			}
			const blocks = results.flatMap((chunk) => chunk.type === "preserved_assistant_block" ? [chunk.block] : [])
			blocks.should.deepEqual([
				{ type: "thinking", thinking: "", signature: "signature-one" },
				{ type: "text", text: "Reading file." },
				{ type: "thinking", thinking: "summary", signature: "signature-two" },
				{ type: "tool_use", id: "call-1", name: "read_file", input: { path: "README.md" } },
			])
			results[results.length - 2].type.should.equal("preserved_assistant_block")
			results[results.length - 1].type.should.equal("tool_calls")
			const history = [
				user,
				{ role: "assistant" as const, content: blocks, preservedThinking: true, modelInfo: { providerId: "anthropic", modelId: "claude-sonnet-5-6", mode: "act" as const } },
				{ role: "user" as const, content: [{ type: "tool_result" as const, tool_use_id: "call-1", content: "contents" }] },
			]
			for await (const _chunk of handler.createMessage("changed system", history)) {
			}
			create.secondCall.args[0].messages[1].content.should.deepEqual(blocks)
		})

		it("should use adaptive thinking and output_config for Claude Opus adaptive models", async () => {
			const handler = new AnthropicHandler({
				apiKey: "test-api-key",
				apiModelId: "claude-opus-4-7",
				reasoningEffort: "xhigh",
			})

			const standardCreate = sinon.stub().resolves(createAsyncIterable())

			sinon.stub(handler as unknown as { ensureClient: () => unknown }, "ensureClient").returns({
				messages: {
					create: standardCreate,
				},
				beta: {
					messages: {
						_client: {},
						create: sinon.stub().resolves(createAsyncIterable()),
					},
				},
			})

			for await (const _chunk of handler.createMessage("system prompt", [{ role: "user", content: "Hello" }])) {
			}

			sinon.assert.calledOnce(standardCreate)
			const requestBody = standardCreate.firstCall.args[0] as Record<string, any>
			requestBody.should.have.property("thinking")
			requestBody.thinking.should.deepEqual({ type: "adaptive" })
			requestBody.should.have.property("output_config")
			requestBody.output_config.should.deepEqual({ effort: "xhigh" })
			should(requestBody.temperature).equal(undefined)
		})
	})
})
