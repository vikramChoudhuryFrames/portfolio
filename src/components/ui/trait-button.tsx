/*
From Uiverse.io by Voxybuns - https://uiverse.io/Voxybuns/lucky-fireant-71
MIT License, Copyright (c) Voxybuns
*/

import React from "react";

interface TraitButtonProps {
    children: React.ReactNode;
    className?: string;
}

export function TraitButton({ children, className = "" }: TraitButtonProps) {
    return (
        <button
            type="button"
            className={`group pointer-events-auto relative w-fit cursor-pointer rounded-[0.75em] border-none bg-[#000000] text-[14px] font-bold sm:text-[15px] ${className}`}
        >
            <span className="box-border block -translate-y-[0.2em] whitespace-nowrap rounded-[0.75em] border-2 border-[#000000] bg-[#e8e8e8] px-[1.15em] py-[0.55em] text-[#000000] transition-transform duration-100 ease-linear group-hover:-translate-y-[0.33em] group-active:translate-y-0">
                {children}
            </span>
        </button>
    );
}