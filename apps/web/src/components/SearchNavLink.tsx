"use client";
// 휴대폰 아래쪽 메뉴의 "검색" 버튼. 누르면 검색칸에 커서를 넣는다.

import type { MouseEvent, ReactNode } from "react";
import Link from "next/link";
import { SEARCH_INPUT_ID } from "@/components/SearchInput";

export function SearchNavLink({ className, children }: { className: string; children: ReactNode }) {
  function focusSearchInput(event: MouseEvent<HTMLAnchorElement>) {
    const searchInput = document.getElementById(SEARCH_INPUT_ID);
    // 다른 화면이면 검색칸이 없다. 이때는 원래 링크대로 첫 화면으로 간다.
    if (!searchInput) return;

    // 이미 검색칸이 있는 화면이면 주소를 옮기지 않는다.
    // 아이폰은 손님이 누른 그 순간에 커서를 넣어야 자판이 올라온다.
    event.preventDefault();
    searchInput.focus();
    searchInput.scrollIntoView({ block: "center" });
  }

  return (
    <Link href="/?focus=search" onClick={focusSearchInput} className={className}>
      {children}
    </Link>
  );
}
