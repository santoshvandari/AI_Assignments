export const API_URL = (import.meta.env.API_URL || "http://localhost:8000/").replace(/\/$/, "");

export const chatEndpoint = `${API_URL}/chat`;

export const streamChatResponse = async ({ message, onEvent }) => {
	const response = await fetch(chatEndpoint, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify({ message }),
	});

	if (!response.ok || !response.body) {
		throw new Error(`Request failed with status ${response.status}`);
	}

	const reader = response.body.getReader();
	const decoder = new TextDecoder("utf-8");
	let buffer = "";

	while (true) {
		const { value, done } = await reader.read();
		if (done) {
			break;
		}

		buffer += decoder.decode(value, { stream: true });
		const events = buffer.split("\n\n");
		buffer = events.pop() || "";

		for (const eventBlock of events) {
			const dataLine = eventBlock
				.split("\n")
				.find((line) => line.startsWith("data:"));

			if (!dataLine) {
				continue;
			}

			const rawPayload = dataLine.replace(/^data:\s*/, "");
			if (!rawPayload) {
				continue;
			}

			try {
				const payload = JSON.parse(rawPayload);
				onEvent?.(payload);
			} catch {
				continue;
			}
		}
	}
};