"use client";

import { useState } from "react";

export default function ReportViewer({ content }: { content: string }) {
  const [expanded, setExpanded] = useState(false);

  const lines = content.split("\n");
  const preview = lines.slice(0, 30).join("\n");

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="px-6 py-4 prose prose-sm max-w-none">
        <pre className="whitespace-pre-wrap text-sm text-gray-700 font-mono leading-relaxed">
          {expanded ? content : preview}
        </pre>
      </div>
      {lines.length > 30 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 border-t border-gray-200 transition-colors"
        >
          {expanded ? "Show less" : `Show full report (${lines.length} lines)`}
        </button>
      )}
    </div>
  );
}
