// 상품 상세정보 화면에 쓸 계산 모음.
// 옵션 글자를 보기 좋게 묶고, 사진을 넣을 자리를 정하고, 다시 보여줄 필요가 없는 그림을 뺀다.

import { findHiddenImageNote, isRepeatedPhoto, type HiddenImageNote } from "./hiddenDetailImages.ts";

export interface DetailOption {
  id: string;
  optionName: string;
  sellingPrice: number;
  isAvailable: boolean;
}

export interface PieceRange {
  min: number;
  max: number;
}

export interface OptionRow {
  id: string;
  label: string; // 묶음 이름을 뺀 나머지 글자. 예: "상품 4~6개"
  price: number;
  isAvailable: boolean;
  pieces: PieceRange | null; // 들어 있는 개수. 알 수 없으면 null
}

export interface OptionGroup {
  title: string; // 묶음 이름. 예: "1.5kg". 묶을 수 없으면 빈 글자
  rows: OptionRow[];
}

// 동그라미 그림이 너무 많으면 세기 어렵다. 이보다 많은 상품은 글자로만 보여준다
const MAX_PIECE_DOTS = 40;

// 앞에 괄호 설명이 붙은 무게도 찾는다. 예: "2.5kg", "(세척) 2kg"
const WEIGHT_AT_FRONT = /^(\([^)]*\)\s*)*[\d.]+\s*(kg|g)$/i;
// "3~4번과"는 개수가 아니라 크기 번호다. 그래서 숫자 바로 뒤에 "과"가 오는 것만 찾는다
const PIECE_RANGE = /(\d+)\s*[-~]\s*(\d+)\s*과/;
// 옵션 끝에 붙은 양. 예: "중과(280g내외) 5과"의 "5과", "왕특대 10입"의 "10입"
// "400g x 2봉"처럼 곱하기로 이어진 양은 함께 뗀다
const AMOUNT_AT_END =
  /^(.*?\S)\s+(\d[\d.]*\s*(?:kg|g|ml|l|과|입|구|개|병|미|팩|마리|봉|박스)(?:\s*\([^)]*\))?(?:\s*[*x×]\s*\d+\S*(?:\s*\([^)]*\))?)?)$/i;

/**
 * 옵션 글자를 묶음 이름과 나머지로 나눈다.
 *
 * 받는 값: optionName - 저장된 옵션 글자. 예: "2.5kg / 상품(6-10과)"
 * 돌려주는 값: title(묶음 이름)과 label(나머지). 나눌 수 없으면 title은 비고 label은 원래 글자다
 */
export function splitOptionName(optionName: string): { title: string; label: string } {
  const name = optionName.trim();
  const parts = name.split(/\s+\/\s+/).filter(Boolean);

  if (parts.length > 1) {
    // "2.5kg / 상품"처럼 무게가 앞에 있으면 무게로 묶고, 아니면 마지막 양을 뺀 앞부분으로 묶는다
    const titlePartCount = WEIGHT_AT_FRONT.test(parts[0]) ? 1 : parts.length - 1;
    return {
      title: parts.slice(0, titlePartCount).join(" · "),
      label: parts.slice(titlePartCount).join(" · "),
    };
  }

  const amount = name.match(AMOUNT_AT_END);
  // "200g * 5봉"은 글자 전체가 양이라 나눌 이름이 없다
  if (amount && !/[*x×]$/.test(amount[1])) return { title: amount[1], label: amount[2] };
  return { title: "", label: name };
}

/**
 * 옵션 글자를 손님이 읽기 쉽게 다듬는다. 개수를 뜻하는 "4-6과"만 "4~6개"로 바꾼다.
 *
 * 받는 값: text - 옵션 글자
 * 돌려주는 값: 다듬은 글자. 예: "상품(4-6과)" → "상품 4~6개"
 */
function toFriendlyLabel(text: string): string {
  return text.replace(/\((\d+)\s*[-~]\s*(\d+)\s*과\)/, " $1~$2개").trim();
}

/**
 * 옵션 글자에서 들어 있는 개수의 범위를 찾는다.
 *
 * 받는 값: optionName - 옵션 글자. 예: "1.5kg / 상품(4-6과)"
 * 돌려주는 값: { min: 4, max: 6 }. 범위가 없거나 그림으로 그리기에 너무 많으면 null
 */
export function findPieceRange(optionName: string): PieceRange | null {
  // "4-6과 2박스"처럼 범위가 여러 번 나오거나 묶음 상품이면 전체 개수를 알 수 없다
  const ranges = optionName.match(new RegExp(PIECE_RANGE, "g")) ?? [];
  if (ranges.length !== 1 || /박스|세트|[*x×]\s*\d/i.test(optionName)) return null;

  const [, minText, maxText] = optionName.match(PIECE_RANGE)!;
  const min = Number(minText);
  const max = Number(maxText);
  return min > 0 && min <= max && max <= MAX_PIECE_DOTS ? { min, max } : null;
}

/**
 * 정해진 방법으로 옵션을 나눠 묶는다.
 *
 * 받는 값: options - 옵션 목록, split - 옵션 글자를 묶음 이름과 나머지로 나누는 방법
 * 돌려주는 값: 묶음 목록. 순서는 받은 목록에서 먼저 나온 순서다
 */
function groupBy(
  options: DetailOption[],
  split: (optionName: string) => { title: string; label: string }
): OptionGroup[] {
  const rowsByTitle = new Map<string, OptionRow[]>();
  for (const option of options) {
    const { title, label } = split(option.optionName);
    const row: OptionRow = {
      id: option.id,
      label: toFriendlyLabel(label),
      price: option.sellingPrice,
      isAvailable: option.isAvailable,
      pieces: findPieceRange(option.optionName),
    };
    rowsByTitle.set(title, [...(rowsByTitle.get(title) ?? []), row]);
  }
  return [...rowsByTitle].map(([title, rows]) => ({ title, rows }));
}

/**
 * 옵션을 무게나 크기로 묶는다. 옵션을 빠뜨리거나 합치지 않는다.
 *
 * 받는 값: options - 화면에 보일 옵션 목록
 * 돌려주는 값: 묶음 목록. 묶어도 줄어드는 것이 없으면 제목 없는 묶음 하나
 */
export function groupOptions(options: DetailOption[]): OptionGroup[] {
  if (options.length === 0) return [];

  const splitMethods = [
    splitOptionName,
    // "(세척) 한입 / 2kg / 20~50g"처럼 위 방법으로 묶이지 않으면 첫 부분으로 묶어 본다
    (optionName: string) => {
      const [title, ...rest] = optionName.trim().split(/\s+\/\s+/);
      return rest.length > 0 ? { title, label: rest.join(" · ") } : { title: "", label: title };
    },
  ];
  for (const split of splitMethods) {
    const groups = groupBy(options, split);
    // 묶음마다 옵션이 하나뿐이면 제목만 늘어나므로 쓰지 않는다
    if (groups.some((group) => group.title && group.rows.length > 1)) return groups;
  }

  return groupBy(options, (optionName) => ({ title: "", label: optionName.trim() }));
}

export interface PhotoPlan {
  cover: string | null; // 첫 장면의 큰 사진
  isCoverCloseUp: boolean; // 사진이 한 장뿐이라 당겨서 보여줘야 하는지
  slots: string[][]; // 글 사이 세 자리에 넣을 사진
}

/**
 * 사진을 첫 장면과 글 사이 세 자리에 나눈다.
 * 맨 위 사진 칸에 이미 나온 대표 사진(첫 번째)은 되도록 다시 쓰지 않는다.
 *
 * 받는 값: photos - 상품 사진 주소 목록. 첫 번째가 대표 사진이다
 * 돌려주는 값: 첫 장면 사진과 자리별 사진
 */
export function planPhotos(photos: string[]): PhotoPlan {
  // 대표 사진은 언제나 남기고, 그 뒤에서 되풀이되는 사진만 뺀다
  const uniquePhotos = [...new Set(photos)].filter((url, i) => i === 0 || !isRepeatedPhoto(url));
  if (uniquePhotos.length <= 1) {
    return { cover: uniquePhotos[0] ?? null, isCoverCloseUp: uniquePhotos.length === 1, slots: [[], [], []] };
  }

  const [, cover, ...rest] = uniquePhotos;
  // 세 장까지는 한 자리에 한 장씩, 더 많으면 남는 사진을 마지막 자리에 모은다
  return { cover, isCoverCloseUp: false, slots: [rest.slice(0, 1), rest.slice(1, 2), rest.slice(2)] };
}

/**
 * 접어서 보여줄 상세 그림을 고른다. 맨 위 사진과 같은 그림, 겹치는 그림, 숨기기로 한 그림은 뺀다.
 *
 * 받는 값: detailImages - 상세 그림 주소, photos - 맨 위에 나온 사진 주소
 * 돌려주는 값: 보여줄 상세 그림 주소
 */
export function pickDetailImages(detailImages: string[], photos: string[]): string[] {
  return [...new Set(detailImages)].filter(
    (url) => !photos.includes(url) && findHiddenImageNote(url) === null
  );
}

/**
 * 숨긴 그림에만 적혀 있던 보관 방법과 배송 안내를 모은다. 그림을 숨겨도 안내는 글로 남긴다.
 *
 * 받는 값: detailImages - 상세 그림 주소
 * 돌려주는 값: 보관 방법과 제주·도서산간 배송 안내. 모르면 null
 */
export function collectHiddenNotes(detailImages: string[]): HiddenImageNote {
  const notes = detailImages.map(findHiddenImageNote);
  return {
    storage: notes.find((note) => note?.storage)?.storage ?? null,
    islandDelivery: notes.find((note) => note?.islandDelivery)?.islandDelivery ?? null,
  };
}

/**
 * 공급사 설명에서 글과 그림을 나눈다. 설명 속 그림도 아주 길어서 상세 이미지와 함께 접어 두기 위해서다.
 *
 * 우리 저장소에 없는 그림은 뺀다. 다른 서버가 막아 깨져 보이는 일이 있었다.
 *
 * 받는 값: html - 공급사 설명
 * 돌려주는 값: textHtml(그림을 뺀 설명)과 images(그림 주소 목록)
 */
export function splitDescriptionImages(html: string): { textHtml: string; images: string[] } {
  const images: string[] = [];
  const textHtml = html.replace(/<img\b[^>]*>/gi, (tag) => {
    const url = tag.match(/\ssrc="(https:\/\/[\w.-]+\.public\.blob\.vercel-storage\.com\/[^"]+)"/i)?.[1];
    if (url) images.push(url.replace(/&amp;/g, "&"));
    return "";
  });
  return { textHtml, images };
}
