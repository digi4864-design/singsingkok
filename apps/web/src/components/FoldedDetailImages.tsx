"use client";

// 공급사가 만든 긴 상세 그림을 접어 두고, 버튼을 누르면 모두 보여주는 화면 조각.

import { useState } from "react";
import Image from "next/image";

const FOLDED_HEIGHT = 620; // 접었을 때 보이는 높이(px)

/**
 * 받는 값: images - 상세 그림 주소, alt - 그림 설명에 쓸 상품 이름
 */
export function FoldedDetailImages({ images, alt }: { images: string[]; alt: string }) {
  const [isOpen, setIsOpen] = useState(false);
  // 그림 한 장이 접은 높이보다 짧으면 이미 다 보이므로 버튼이 필요 없다
  const [isShortImage, setIsShortImage] = useState(false);
  const isFolded = !isOpen && !isShortImage;
  // 접혀 있을 때는 첫 그림만 받아 화면을 빨리 띄운다
  const visibleImages = isFolded ? images.slice(0, 1) : images;

  function checkImageHeight(image: HTMLImageElement) {
    if (images.length === 1 && image.offsetHeight > 0 && image.offsetHeight <= FOLDED_HEIGHT) {
      setIsShortImage(true);
    }
  }

  return (
    <div>
      <div className="relative overflow-hidden" style={isFolded ? { maxHeight: FOLDED_HEIGHT } : undefined}>
        {visibleImages.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={`${alt} 상세이미지 ${i + 1}`}
            width={1000}
            height={1000}
            // 우리 저장소에 없는 그림은 크기를 줄이는 기능을 쓸 수 없어 그대로 보여준다
            unoptimized={!new URL(src).hostname.endsWith(".public.blob.vercel-storage.com")}
            sizes="(max-width: 768px) 100vw, 672px"
            className="block w-full h-auto"
            onLoad={(event) => checkImageHeight(event.currentTarget)}
          />
        ))}
        {isFolded && (
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
        )}
      </div>
      {isFolded && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="mt-2 w-full min-h-12 rounded-lg border border-primary text-primary font-semibold hover:bg-primary/5 active:bg-primary/10 transition"
        >
          상세 이미지 모두 펼치기
        </button>
      )}
    </div>
  );
}
