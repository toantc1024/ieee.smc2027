import React from "react";

interface ContainerFrameProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * ContainerFrame provides the core structural layout matching HCMUTE design:
 * - Centered max-width container with responsive horizontal padding
 * - Clean white card background with subtle borders and shadow
 */
export function ContainerFrame({
  children,
  className = "",
}: ContainerFrameProps) {
  return (
    <div className="w-full relative min-h-screen bg-white">
      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`bg-white relative ${className}`}>
          {children}
        </div>
      </div>
    </div>
  );
}
