"use client";

import { useState, useRef, useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

type TooltipPosition = "top" | "bottom" | "left" | "right";

type TooltipProps = {
  children: ReactNode;
  content: string;
  position?: TooltipPosition;
  delay?: number;
};

export function Tooltip({ children, content, position = "top", delay = 200 }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  function calculatePosition() {
    if (!triggerRef.current) return;

    const rect = triggerRef.current.getBoundingClientRect();
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const gap = 8;

    let top = 0;
    let left = 0;

    switch (position) {
      case "top":
        top = rect.top + scrollY - gap;
        left = rect.left + scrollX + rect.width / 2;
        break;
      case "bottom":
        top = rect.bottom + scrollY + gap;
        left = rect.left + scrollX + rect.width / 2;
        break;
      case "left":
        top = rect.top + scrollY + rect.height / 2;
        left = rect.left + scrollX - gap;
        break;
      case "right":
        top = rect.top + scrollY + rect.height / 2;
        left = rect.right + scrollX + gap;
        break;
    }

    setCoords({ top, left });
  }

  function handleMouseEnter() {
    timeoutRef.current = setTimeout(() => {
      calculatePosition();
      setIsVisible(true);
    }, delay);
  }

  function handleMouseLeave() {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
  }

  function handleFocus() {
    calculatePosition();
    setIsVisible(true);
  }

  function handleBlur() {
    setIsVisible(false);
  }

  const positionStyles: Record<TooltipPosition, string> = {
    top: "-translate-x-1/2 -translate-y-full",
    bottom: "-translate-x-1/2",
    left: "-translate-x-full -translate-y-1/2",
    right: "-translate-y-1/2",
  };

  const arrowStyles: Record<TooltipPosition, string> = {
    top: "bottom-0 left-1/2 -translate-x-1/2 translate-y-full border-t-neutral-800 border-x-transparent border-b-transparent",
    bottom: "top-0 left-1/2 -translate-x-1/2 -translate-y-full border-b-neutral-800 border-x-transparent border-t-transparent",
    left: "right-0 top-1/2 translate-x-full -translate-y-1/2 border-l-neutral-800 border-y-transparent border-r-transparent",
    right: "left-0 top-1/2 -translate-x-full -translate-y-1/2 border-r-neutral-800 border-y-transparent border-l-transparent",
  };

  // Only render portal on client side when visible
  const canRenderPortal = typeof document !== "undefined" && isVisible;

  return (
    <>
      <div
        ref={triggerRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className="inline-flex"
      >
        {children}
      </div>

      {canRenderPortal && createPortal(
        <div
          role="tooltip"
          className={`fixed z-[100] px-2 py-1 text-xs font-medium text-white bg-neutral-800 rounded shadow-medium whitespace-nowrap pointer-events-none animate-[fadeIn_100ms_ease-out] ${positionStyles[position]}`}
          style={{ top: coords.top, left: coords.left }}
        >
          {content}
          <span
            className={`absolute w-0 h-0 border-4 ${arrowStyles[position]}`}
            aria-hidden="true"
          />
        </div>,
        document.body
      )}
    </>
  );
}
