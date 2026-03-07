import { useEffect, useMemo, useRef, useState } from "react";
import MessagesArea from "../components/MessagesArea";
import SidePanel from "../components/SidePanel";
import UserInput from "../components/UserInput";
import { streamChatResponse } from "../api/base";

const createMessage = (role, content) => ({
	id: `${role}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
	role,
	content,
});

const ChatInterface = () => {
	const [input, setInput] = useState("");
	const [messages, setMessages] = useState([]);
	const [status, setStatus] = useState("");
	const [toolLogs, setToolLogs] = useState([]);
	const [latency, setLatency] = useState("");
	const [isStreaming, setIsStreaming] = useState(false);
	const [lastUserPrompt, setLastUserPrompt] = useState("");
	const [lastAssistantMessageId, setLastAssistantMessageId] = useState("");
	const scrollRef = useRef(null);

	useEffect(() => {
		scrollRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
	}, [messages, status, toolLogs]);

	const tokenUsage = useMemo(() => {
		const assistantText = messages
			.filter((message) => message.role === "assistant")
			.map((message) => message.content)
			.join(" ");

		if (!assistantText.trim()) {
			return "~0";
		}

		return `~${Math.max(1, Math.ceil(assistantText.length / 4))}`;
	}, [messages]);

	const streamChat = async (prompt, options = { appendUser: true }) => {
		const text = prompt.trim();
		if (!text || isStreaming) {
			return;
		}

		setIsStreaming(true);
		setStatus("Thinking...");
		setLatency("");
		setToolLogs([]);

		if (options.appendUser) {
			setLastUserPrompt(text);
			setMessages((previous) => [...previous, createMessage("user", text)]);
		}

		const assistantMessage = createMessage("assistant", "");
		setLastAssistantMessageId(assistantMessage.id);
		setMessages((previous) => [...previous, assistantMessage]);

		try {
			await streamChatResponse({
				message: text,
				onEvent: (payload) => {
					if (payload.type === "token") {
						setMessages((previous) =>
							previous.map((message) =>
								message.id === assistantMessage.id
									? { ...message, content: `${message.content}${payload.text}` }
									: message
							)
						);
					} else if (payload.type === "status") {
						setStatus(payload.content || "Thinking...");
					} else if (payload.type === "tool_log") {
						setToolLogs((previous) => [
							...previous,
							{
								tool: payload.tool || "tool",
								input: payload.input || null,
								output: payload.output || "",
							},
						]);
					} else if (payload.type === "metadata") {
						setLatency(payload.latency || "--");
					}
				},
			});
		} catch (error) {
			const fallbackText = "Unable to reach backend. Please try again.";
			setMessages((previous) =>
				previous.map((message) =>
					message.id === assistantMessage.id
						? { ...message, content: fallbackText }
						: message
				)
			);
			setStatus(error instanceof Error ? error.message : "Request failed");
		} finally {
			setIsStreaming(false);
			setStatus("");
		}
	};

	const handleSend = async () => {
		const text = input.trim();
		if (!text || isStreaming) {
			return;
		}

		setInput("");
		await streamChat(text, { appendUser: true });
	};

	const handleRegenerate = async () => {
		if (!lastUserPrompt || isStreaming) {
			return;
		}

		setMessages((previous) => {
			const copy = [...previous];
			for (let index = copy.length - 1; index >= 0; index -= 1) {
				if (copy[index].role === "assistant") {
					copy.splice(index, 1);
					break;
				}
			}
			return copy;
		});

		await streamChat(lastUserPrompt, { appendUser: false });
	};

	const handleCopy = async (messageContent) => {
		if (!messageContent) {
			return;
		}

		try {
			await navigator.clipboard.writeText(messageContent);
		} catch {
			setStatus("Copy failed. Please copy manually.");
		}
	};

	return (
		<div className="h-screen bg-gray-950 text-gray-100 p-4">
			<div className="h-full mx-auto max-w-7xl rounded-xl border border-gray-800 bg-gray-900/60 overflow-hidden flex">
				<div className="flex-1 flex flex-col">
					<header className="px-6 py-4 border-b border-gray-800">
						<h1 className="text-lg font-semibold">Chat Copilot</h1>
						<p className="text-xs text-gray-400">Streaming + Tools + Audit Log</p>
					</header>

					<MessagesArea
						messages={messages}
						scrollRef={scrollRef}
						status={status}
						isStreaming={isStreaming}
						onRegenerate={handleRegenerate}
						onCopy={handleCopy}
						lastAssistantMessageId={lastAssistantMessageId}
					/>

					<UserInput
						handleSend={handleSend}
						input={input}
						setInput={setInput}
						isStreaming={isStreaming}
					/>
				</div>

				<SidePanel toolLogs={toolLogs} latency={latency} tokenUsage={tokenUsage} />
			</div>
		</div>
	);
};

export default ChatInterface;
