import React from "react";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="civic-card flex flex-col items-center justify-center px-6 py-12 text-center">
      <svg
        width="88"
        height="88"
        viewBox="0 0 88 88"
        fill="none"
        aria-hidden="true"
        className="mb-4"
      >
        <rect width="88" height="88" rx="24" fill="#FAF6EE" />
        <path
          d="M44 20L22 34V62C22 64.2091 23.7909 66 26 66H62C64.2091 66 66 64.2091 66 62V34L44 20Z"
          stroke="#0B3D2E"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M34 48L41 55L55 40"
          stroke="#E8A33D"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <h3 className="text-lg font-bold text-[#0B3D2E]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[#4B6159]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
