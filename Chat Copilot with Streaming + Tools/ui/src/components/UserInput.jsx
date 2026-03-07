import React from "react";

const UserInput = ({ handleSend, input, setInput, isStreaming }) => {
  return (
    <div className="p-4 bg-gray-800">
      <div className="flex gap-2">
        <textarea
          rows={2}
          className="flex-1 bg-gray-700 p-2 rounded outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Ask about policy or math..."
        />
        <button
          onClick={handleSend}
          disabled={isStreaming}
          className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default UserInput;
