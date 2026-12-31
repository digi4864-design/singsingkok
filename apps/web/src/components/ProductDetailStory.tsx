// 상품이 가진 사진, 옵션, 원산지, 설명으로 상세정보 화면을 만드는 파일.
// 정보가 없는 부분은 제목까지 숨긴다. 계산은 lib/productDetail.ts, 종류별 설명은 lib/productGuides.ts에 있다.

import Image from "next/image";
import { FoldedDetailImages } from "@/components/FoldedDetailImages";
import { formatWon } from "@/lib/format";
import {
  collectHiddenNotes,
  groupOptions,
  pickDetailImages,
  planPhotos,
  splitDescriptionImages,
  type DetailOption,
  type OptionRow,
  type PieceRange,
} from "@/lib/productDetail";
import { findProductGuide } from "@/lib/productGuides";
import { getKnownOrigin, getSellablePrices } from "@/lib/seo";

const HEADING_CLASS = "font-serif text-[25px] leading-snug font-bold tracking-tight mb-4";
const PHOTO_SIZES = "(max-width: 768px) 100vw, 672px";
// 옵션이 아주 많은 상품은 묶음마다 이만큼만 먼저 보여주고 나머지는 접는다
const ROWS_BEFORE_FOLD = 8;

interface ProductDetailStoryProps {
  name: string;
  categoryName: string | null;
  origin: string | null;
  photos: string[]; // 맨 위 사진 칸에 나온 사진. 첫 번째가 대표 사진이다
  detailImages: string[];
  descriptionHtml: string; // 내부 안내를 이미 걸러낸 공급사 설명
  isActive: boolean;
  options: DetailOption[];
}

/** 들어 있는 개수를 동그라미로 그린다. 색이 찬 것은 가장 적을 때, 점선은 가장 많을 때까지의 개수다. */
function PieceDots({ pieces }: { pieces: PieceRange }) {
  return (
    <div className="flex flex-wrap gap-1 mt-0.5 mb-2" aria-hidden="true">
      {Array.from({ length: pieces.max }, (_, i) => (
        <span
          key={i}
          className={`size-3.5 rounded-full ${
            i < pieces.min ? "bg-[#e08a2b]" : "border-[1.5px] border-dashed border-[#e08a2b]"
          }`}
        />
      ))}
    </div>
  );
}

/** 옵션 한 줄: 이름과 가격(품절이면 품절). */
function OptionLine({ row }: { row: OptionRow }) {
  return (
    <li>
      <div
        className={`flex items-baseline justify-between gap-3 py-1.5 ${row.isAvailable ? "" : "text-foreground/60"}`}
      >
        <span className="min-w-0">{row.label}</span>
        <span className={`shrink-0 ${row.isAvailable ? "font-bold text-gold" : ""}`}>
          {row.isAvailable ? formatWon(row.price) : "품절"}
        </span>
      </div>
      {row.pieces && <PieceDots pieces={row.pieces} />}
    </li>
  );
}

/** 글 사이에 넣는 사진. 한 장이면 크게, 여러 장이면 두 줄로 놓고 홀수면 마지막 장을 넓게 채운다. */
function PhotoRow({ photos, alt }: { photos: string[]; alt: string }) {
  if (photos.length === 0) return null;
  const isOdd = photos.length % 2 === 1;
  return (
    <div className="mt-12 -mx-4 md:mx-0 grid grid-cols-2 gap-1">
      {photos.map((src, i) => {
        const isWide = isOdd && i === photos.length - 1;
        return (
          <div key={src} className={`relative bg-sand ${isWide ? "col-span-2 aspect-square" : "aspect-[4/5]"}`}>
            <Image src={src} alt={`${alt} 사진`} fill sizes={PHOTO_SIZES} className="object-cover" />
          </div>
        );
      })}
    </div>
  );
}

/**
 * 상세정보 전체 화면.
 *
 * 받는 값: ProductDetailStoryProps(상품 이름, 분류, 원산지, 사진, 상세 그림, 설명, 옵션)
 */
export function ProductDetailStory(props: ProductDetailStoryProps) {
  const { name, categoryName, photos, options } = props;
  const origin = getKnownOrigin(props.origin);
  // 공급사 글은 띄어쓰기가 모두 "줄을 바꾸지 않는 빈칸"이라 휴대폰에서 줄이 이상하게 끊긴다
  const description = splitDescriptionImages(props.descriptionHtml.replace(/&nbsp;|\u00a0/g, " "));
  const descriptionHtml = description.textHtml.replace(/<p>\s*<\/p>/g, "");
  const descriptionText = descriptionHtml.replace(/<[^>]*>/g, " ").trim();

  const guide = findProductGuide(name, categoryName, origin, descriptionText);
  const traits = [
    { label: "모양", text: guide?.shape },
    { label: "맛", text: guide?.taste },
    { label: "제철", text: guide?.season },
  ].filter((trait) => trait.text);

  const { cover, isCoverCloseUp, slots } = planPhotos(photos);
  const detailImages = pickDetailImages([...props.detailImages, ...description.images], photos);
  const { storage, islandDelivery } = collectHiddenNotes(props.detailImages);
  const sellablePrices = getSellablePrices(props.isActive, options);
  const groups = groupOptions(options);
  const hasPieces = groups.some((group) => group.rows.some((row) => row.pieces));

  return (
    <section aria-label="상세정보" className="mt-16 max-w-2xl mx-auto">
      <div className="-mx-4 md:mx-0 bg-forest text-background">
        <div className="px-5 pt-10 pb-7">
          {origin && <p className="text-[15px] text-background/80">원산지 {origin}</p>}
          <p className="font-serif text-4xl leading-tight font-bold tracking-tight mt-1">{name}</p>
        </div>
        {cover && (
          <div className="relative aspect-[4/5] md:aspect-square overflow-hidden">
            <Image
              src={cover}
              alt={`${name} 사진`}
              fill
              sizes={isCoverCloseUp ? "(max-width: 768px) 160vw, 1000px" : PHOTO_SIZES}
              className={`object-cover ${isCoverCloseUp ? "scale-150" : ""}`}
            />
          </div>
        )}
      </div>

      <div className="mt-12">
        <h2 className={HEADING_CLASS}>한눈에 보기</h2>
        <dl className="grid grid-cols-[84px_1fr] [&>*]:border-t [&>*]:border-sand [&>*]:py-3 [&>dt]:text-sm [&>dt]:text-foreground/70 [&>dd]:font-semibold">
          {origin && (
            <>
              <dt>원산지</dt>
              <dd>{origin}</dd>
            </>
          )}
          <dt>가격</dt>
          <dd>
            {sellablePrices.length > 0 ? (
              <>
                {formatWon(Math.min(...sellablePrices))}부터
                <span className="block text-[13px] font-normal text-foreground/70">
                  고를 수 있는 옵션 {sellablePrices.length}가지
                </span>
              </>
            ) : (
              "지금은 품절이에요"
            )}
          </dd>
          <dt>발송</dt>
          <dd>결제 확인 후 2~3일 이내</dd>
          <dt>배송비</dt>
          <dd>
            무료
            {islandDelivery === "배송 불가" ? (
              <span className="block text-[15px] text-red-700">제주·도서산간에는 보내 드릴 수 없어요</span>
            ) : (
              <span className="block text-[13px] font-normal text-foreground/70">
                {islandDelivery === "추가 배송비"
                  ? "제주 3,000원, 도서산간 6,000원의 추가 배송비가 들 수 있어요"
                  : "제주·도서산간은 추가 배송비가 들 수 있어요"}
              </span>
            )}
          </dd>
          {/* 종류별 보관 안내가 있으면 더 자세한 그쪽만 보여준다. 둘이 다르면 손님이 헷갈린다 */}
          {storage && !guide?.care && (
            <>
              <dt>보관</dt>
              <dd>
                {storage} 보관
                <span className="block text-[13px] font-normal text-foreground/70">
                  상품에 붙은 표시가 다르면 그 표시를 따라 주세요
                </span>
              </dd>
            </>
          )}
        </dl>
      </div>

      <PhotoRow photos={slots[0]} alt={name} />

      {guide && traits.length > 0 && (
        <div className="mt-12">
          <h2 className={HEADING_CLASS}>{guide.name} 알아보기</h2>
          <dl className="space-y-4">
            {traits.map((trait) => (
              <div key={trait.label}>
                <dt className="text-sm font-bold text-primary">{trait.label}</dt>
                <dd className="text-lg font-semibold leading-normal">{trait.text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[13px] text-foreground/70">
            일반적인 특징이라 상품마다 다를 수 있어요.
          </p>
        </div>
      )}

      <PhotoRow photos={slots[1]} alt={name} />

      <div className="mt-12">
        <h2 className={HEADING_CLASS}>{hasPieces ? "몇 개 들었는지 보고 고르세요" : "필요한 만큼 고르세요"}</h2>
        {groups.map((group) => {
          // 묶음이 하나이고 이름이 상품 이름과 같으면 위에서 이미 본 말이라 되풀이하지 않는다
          const title = groups.length === 1 && group.title === name ? "" : group.title;
          const firstRows = group.rows.slice(0, ROWS_BEFORE_FOLD);
          const foldedRows = group.rows.slice(ROWS_BEFORE_FOLD);
          return (
            <div key={group.title} className="border-t-2 border-foreground pt-3 pb-5">
              {title && <h3 className="text-[17px] font-bold mb-1">{title}</h3>}
              <ul>
                {firstRows.map((row) => (
                  <OptionLine key={row.id} row={row} />
                ))}
              </ul>
              {foldedRows.length > 0 && (
                <details>
                  <summary className="cursor-pointer py-3 font-semibold text-primary">
                    나머지 {foldedRows.length}가지 보기
                  </summary>
                  <ul>
                    {foldedRows.map((row) => (
                      <OptionLine key={row.id} row={row} />
                    ))}
                  </ul>
                </details>
              )}
            </div>
          );
        })}
        {hasPieces && (
          <p className="text-[13px] text-foreground/70">
            색이 찬 동그라미는 가장 적을 때, 점선까지는 가장 많을 때의 개수예요. 실제 개수는 조금
            다를 수 있어요. 무게가 같으면 개수가 적을수록 한 알이 커요.
          </p>
        )}
      </div>

      <PhotoRow photos={slots[2]} alt={name} />

      {(descriptionText || guide?.care) && (
        <div className="mt-12 -mx-4 md:mx-0 bg-sand px-5 py-10 space-y-9 text-[17px] leading-relaxed">
          {descriptionText && (
            <div>
              <h2 className={HEADING_CLASS}>상품 안내</h2>
              <div
                className="[&_p]:mb-3"
                dangerouslySetInnerHTML={{ __html: descriptionHtml }}
              />
            </div>
          )}
          {guide?.care && (
            <div>
              <h2 className={HEADING_CLASS}>받으면 이렇게 하세요</h2>
              <p>{guide.care}</p>
              <p className="mt-3 text-[13px] text-foreground/70">
                상품에 붙은 보관 방법이 다르면 그 표시를 따라 주세요.
              </p>
            </div>
          )}
        </div>
      )}

      <div className="mt-12">
        <h2 className={HEADING_CLASS}>주문 전에 알아 두세요</h2>
        <ul className="[&>li]:border-t [&>li]:border-sand [&>li]:py-3">
          <li>모양, 색, 크기가 사진과 조금 다를 수 있어요.</li>
          <li>받으면 바로 상태를 확인해 주세요. 문제가 있으면 사진을 찍어 되도록 그날, 늦어도 7일 안에 고객센터로
            알려 주세요.</li>
          <li>원재료와 소비기한은 상품에 붙은 표시를 확인해 주세요.</li>
        </ul>
      </div>

      {detailImages.length > 0 && (
        <div className="mt-12">
          <h2 className={HEADING_CLASS}>상세 이미지</h2>
          <FoldedDetailImages images={detailImages} alt={name} />
        </div>
      )}
    </section>
  );
}
