"use client";

import React, { useState } from "react";
import { Globe } from "lucide-react";
import { COMMITTEE_GROUPS } from "@/data/conference";
import { SectionContainer } from "@/components/layout/SectionContainer";

export function Committee() {
  const [activeGroupIndex, setActiveGroupIndex] = useState<number>(0);

  const activeGroup = COMMITTEE_GROUPS[activeGroupIndex] || COMMITTEE_GROUPS[0];

  return (
    <SectionContainer id="committee" fullWidthBg="bg-white">
      <div className="py-6 sm:py-8">
        <div className="pb-4 border-b border-[#D4E4F2]">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#004B87]">
            Organizing Committee <span className="text-[#00629B]">&amp; Leadership</span>
          </h2>
          <p className="mt-1 text-sm sm:text-base text-[#3B5F8A]">
            International Steering &amp; Local Organizing Committees
          </p>
        </div>

        <div className="py-3 border-b border-[#D4E4F2] flex flex-wrap items-center gap-2">
          {COMMITTEE_GROUPS.map((group, idx) => (
            <button
              key={group.groupName}
              type="button"
              onClick={() => setActiveGroupIndex(idx)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                activeGroupIndex === idx
                  ? "bg-[#00629B] text-white"
                  : "bg-[#F4F8FD] hover:bg-[#EBF4FB] text-[#2A4D77] border border-[#D4E4F2]"
              }`}
            >
              {group.groupName}
            </button>
          ))}
        </div>

        <div className="pt-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg sm:text-xl font-bold text-[#004B87] tracking-tight">
              {activeGroup.groupName}
            </h3>
            <span className="text-xs font-semibold text-[#00629B] bg-[#EBF4FB] border border-[#BFD5EA] px-2.5 py-1 rounded-md">
              {activeGroup.members.length} Members
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {activeGroup.members.map((member, index) => (
              <div
                key={index}
                className="p-4 bg-white border border-[#D4E4F2] rounded-lg hover:border-[#00629B] transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold px-2.5 py-0.5 bg-[#EBF4FB] border border-[#BFD5EA] text-[#00629B] rounded">
                      {member.role}
                    </span>
                    <span className="text-xs text-[#3B5F8A] font-medium">
                      {member.country}
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-[#004B87] tracking-tight">
                    {member.name}
                  </h4>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#E6EFF8] flex items-center justify-between text-xs text-[#3B5F8A]">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Globe className="w-3.5 h-3.5 text-[#00629B]" />
                    <span>{member.country}</span>
                  </span>
                  <span className="text-[#52739C]">IEEE SMC 2027</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SectionContainer>
  );
}
