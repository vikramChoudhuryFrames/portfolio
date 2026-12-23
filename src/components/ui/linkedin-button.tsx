/*
From Uiverse.io by vinodjangid07 - https://uiverse.io/vinodjangid07/wonderful-yak-52
MIT License, Copyright (c) vinodjangid07 (Vinod Jangid)
*/

import React from "react";

interface LinkedInButtonProps {
    href?: string;
    label?: string;
    className?: string;
}

export function LinkedInButton({
    href = "https://www.linkedin.com/in/vikram-choudhury-347710360",
    label = "Visit LinkedIn profile",
    className = "",
}: LinkedInButtonProps) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className={`group relative flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-[7px] border-none bg-transparent transition-all duration-300 ${className}`}
        >
            <span className="flex h-full w-full items-center justify-center rounded-[10px] border border-[rgba(156,156,156,0.466)] bg-transparent tracking-[0.8px] backdrop-blur-0 transition-all duration-300 group-hover:bg-[rgba(156,156,156,0.466)] group-hover:backdrop-blur-[4px]">
                <svg
                    fill="white"
                    viewBox="0 0 448 512"
                    className="h-[1.3em] w-[1.3em]"
                    aria-hidden="true"
                >
                    <path d="M100.28 448H7.4V148.9h92.88zM53.79 108.1C24.09 108.1 0 83.5 0 53.8a53.79 53.79 0 0 1 107.58 0c0 29.7-24.1 54.3-53.79 54.3zM447.9 448h-92.68V302.4c0-34.7-.7-79.2-48.29-79.2-48.29 0-55.69 37.7-55.69 76.7V448h-92.78V148.9h89.08v40.8h1.3c12.4-23.5 42.69-48.3 87.88-48.3 94 0 111.28 61.9 111.28 142.3V448z" />
                </svg>
            </span>
            <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 h-full w-full origin-bottom rounded-[10px] bg-[#0077b5] transition-all duration-300 group-hover:rotate-[35deg]"
            />
        </a>
    );
}
