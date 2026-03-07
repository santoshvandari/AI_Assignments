import React from "react";

const SidePanel = ({ toolLogs, latency, tokenUsage }) => {
  return (
    <div className="w-80 bg-gray-800 p-4 flex flex-col gap-4 overflow-y-auto">
      <h2 className="font-bold border-b border-gray-700 pb-2">
        Audit Log & Tools
      </h2>

      <div className="text-xs space-y-2">
        <div className="flex justify-between text-gray-400">
          <span>Latency:</span>
          <span>{latency || "--"}</span>
        </div>
        <div className="flex justify-between text-gray-400">
          <span>Tokens:</span>
          <span>{tokenUsage || "~0"} (mock)</span>
        </div>
      </div>

      <div className="space-y-3">
        {toolLogs.map((log, i) => (
          <div
            key={i}
            className="p-2 bg-gray-900 border-l-2 border-green-500 rounded text-xs"
          >
            <div className="font-bold text-green-400 uppercase">{log.tool}</div>
            {log.input && (
              <div className="text-gray-500 mt-1 italic">
                In: {JSON.stringify(log.input)}
              </div>
            )}
            <div className="text-gray-300 mt-1">Out: {log.output}</div>
          </div>
        ))}
        {toolLogs.length === 0 && (
          <p className="text-gray-500 text-xs italic">No tool calls yet.</p>
        )}
      </div>
    </div>
  );
};

export default SidePanel;
