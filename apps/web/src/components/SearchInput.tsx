"use client";
// 첫 화면의 상품 검색칸. 아래쪽 메뉴의 "검색"을 누르고 들어오면 커서를 넣어 준다.

import { useEffect, useRef } from "react";

// 아래쪽 메뉴의 검색 버튼(SearchNavLink)이 이 이름으로 검색칸을 찾는다
export const SEARCH_INPUT_ID = "product-search";

/**
 * 받는 값: defaultValue - 이미 검색한 말, shouldFocus - 화면이 열릴 때 커서를 넣을지
 */
export function SearchInput({
  defaultValue,
  shouldFocus,
}: {
  defaultValue?: string;
  shouldFocus: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (shouldFocus) inputRef.current?.focus();
  }, [shouldFocus]);

  return (
    <input
      ref={inputRef}
      id={SEARCH_INPUT_ID}
      name="q"
      defaultValue={defaultValue}
      placeholder="상품명 검색"
      aria-label="상품명 검색"
      className="flex-1 border border-sand rounded-lg px-3 py-2 text-sm"
    />
  );
}
