import React from "react";

interface InternshipBadgeProps {
    label?: string;
    className?: string;
}

export function InternshipBadge({
    label = "Open to internships",
    className = "",
}: InternshipBadgeProps) {
    return (
        <span
            className={`inline-flex items-center gap-2.5 whitespace-nowrap rounded-full border border-[#d6d6d0] bg-[#f4f4f1] px-4 py-2 text-[14px] font-medium text-[#181818] shadow-xs sm:text-[15px] ${className}`}
        >
            <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-600" />
            </span>
            {label}
        </span>
    );
}