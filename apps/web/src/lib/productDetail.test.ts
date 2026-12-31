// 상세정보 화면의 계산이 맞는지 확인하는 자동 시험. 실행: npm test -w web

import assert from "node:assert/strict";
import { test } from "node:test";
import {
  collectHiddenNotes,
  findPieceRange,
  groupOptions,
  pickDetailImages,
  planPhotos,
  splitDescriptionImages,
  splitOptionName,
} from "./productDetail.ts";
import { findProductGuide } from "./productGuides.ts";

/** 옵션 글자 목록을 시험용 옵션으로 바꾼다. */
function makeOptions(names: string[]) {
  return names.map((optionName, i) => ({
    id: `option-${i}`,
    optionName,
    sellingPrice: 1000 * (i + 1),
    isAvailable: i % 2 === 0,
  }));
}

test("옵션 글자를 묶음 이름과 나머지로 나눈다", () => {
  assert.deepEqual(splitOptionName("2.5kg / 상품(6-10과)"), { title: "2.5kg", label: "상품(6-10과)" });
  assert.deepEqual(splitOptionName("특대 / 13-16cm / 5입"), { title: "특대 · 13-16cm", label: "5입" });
  assert.deepEqual(splitOptionName("왕특대 10입"), { title: "왕특대", label: "10입" });
  assert.deepEqual(splitOptionName("볶음땅콩 400g x 2봉"), { title: "볶음땅콩", label: "400g x 2봉" });
  assert.deepEqual(splitOptionName("(세척) 2kg / 한입 / 개당 20-50g"), {
    title: "(세척) 2kg",
    label: "한입 · 개당 20-50g",
  });
});

test("나눌 수 없는 옵션은 원래 글자를 그대로 둔다", () => {
  for (const name of ["1kg", "200g * 5봉", "홈마카세 세트 (우니100g,감태4g)"]) {
    assert.deepEqual(splitOptionName(name), { title: "", label: name });
  }
});

test("개수 범위만 그림으로 그리고 크기 번호는 그리지 않는다", () => {
  assert.deepEqual(findPieceRange("1.5kg / 상품(4-6과)"), { min: 4, max: 6 });
  assert.deepEqual(findPieceRange("1.5kg 팩 18~24과"), { min: 18, max: 24 });
  for (const name of ["2kg (소과/3-4번과)", "1.5kg 팩 18~24과 *2 (3kg)", "4.5kg / 소과(25-45과)", "13-16cm", "10과 내외"]) {
    assert.equal(findPieceRange(name), null, name);
  }
});

test("묶은 뒤에도 옵션, 가격, 품절이 모두 남는다", () => {
  const options = makeOptions(["특대 5입", "특대 10입", "왕특대 5입", "맛보기"]);
  const groups = groupOptions(options);
  assert.deepEqual(groups.map((group) => group.title), ["특대", "왕특대", ""]);
  const rows = groups.flatMap((group) => group.rows);
  assert.equal(rows.length, options.length);
  for (const option of options) {
    const row = rows.find((candidate) => candidate.id === option.id);
    assert.equal(row?.price, option.sellingPrice);
    assert.equal(row?.isAvailable, option.isAvailable);
  }
});

test("묶어도 하나씩이면 제목 없이 원래 글자로 보여준다", () => {
  const groups = groupOptions(makeOptions(["1.5kg / 상품(4-6과)", "2.5kg / 상품(6-10과)"]));
  assert.deepEqual(groups.map((group) => group.title), [""]);
  assert.deepEqual(groups[0].rows.map((row) => row.label), ["1.5kg / 상품 4~6개", "2.5kg / 상품 6~10개"]);
  assert.deepEqual(groupOptions([]), []);
});

test("마지막 부분으로 묶이지 않으면 첫 부분으로 묶는다", () => {
  const groups = groupOptions(makeOptions(["(세척) 한입 / 2kg / 20~50g", "(세척) 한입 / 3kg / 20~50g"]));
  assert.deepEqual(groups.map((group) => group.title), ["(세척) 한입"]);
  assert.deepEqual(groups[0].rows.map((row) => row.label), ["2kg · 20~50g", "3kg · 20~50g"]);
});

test("사진을 겹치지 않게 나누고 대표 사진은 다시 쓰지 않는다", () => {
  assert.deepEqual(planPhotos([]), { cover: null, isCoverCloseUp: false, slots: [[], [], []] });
  assert.deepEqual(planPhotos(["a", "a"]), { cover: "a", isCoverCloseUp: true, slots: [[], [], []] });
  assert.deepEqual(planPhotos(["a", "b"]), { cover: "b", isCoverCloseUp: false, slots: [[], [], []] });
  assert.deepEqual(planPhotos(["a", "b", "c", "d", "e"]).slots, [["c"], ["d"], ["e"]]);
});

test("맨 위 사진과 같은 그림, 겹치는 그림, 숨기기로 한 그림은 뺀다", () => {
  const hidden = "https://example.com/products/cmy24fa7u0098l007tpe5omek/manual-detail-1798179044022-ms1d5.jpg";
  assert.deepEqual(pickDetailImages(["photo", "long", "long", hidden], ["photo"]), ["long"]);
});

test("숨긴 그림에만 있던 보관 방법과 배송 불가 안내는 남는다", () => {
  const base = "https://example.com/products/";
  const frozenPollack = base + "cmy0oxjov007tjy08tlg944pd/manual-detail-1798066751906-yuwbp.jpg";
  const oysterKimchi = base + "cmxqohf720003l408236ilovh/manual-detail-1797462831087-9x5h1.jpg";
  assert.deepEqual(collectHiddenNotes([frozenPollack]), { storage: "냉동", islandDelivery: "배송 불가" });
  assert.deepEqual(collectHiddenNotes([oysterKimchi]), { storage: null, islandDelivery: "배송 불가" });
  assert.deepEqual(collectHiddenNotes(["https://example.com/long.jpg"]), {
    storage: null,
    islandDelivery: null,
  });
});

test("숨긴 그림에 금액이 있던 상품만 추가 배송비 금액을 알려준다", () => {
  const base = "https://example.com/products/";
  assert.equal(collectHiddenNotes([base + "cmyapqlup00ghjs0720mrtdgh/manual-detail-1798673107422-egibp.jpg"]).islandDelivery, "추가 배송비");
  assert.equal(collectHiddenNotes([base + "cmxc6emf1009tjk08157ojz5l/manual-detail-1797474127880-92yoz.jpg"]).islandDelivery, null);
});

test("내용이 같은 사진은 상세정보에서 빼고 대표 사진은 남긴다", () => {
  const repeated = "https://example.com/products/cmthdovcd02uoukf8o8674d9q/thumb-2.jpg";
  assert.equal(planPhotos(["main", repeated, "third"]).cover, "third");
  assert.equal(planPhotos([repeated]).cover, repeated);
});

test("설명 속 그림은 글과 나누고 우리 저장소의 그림만 쓴다", () => {
  assert.deepEqual(splitDescriptionImages('<p>안내<img src="https://s.public.blob.vercel-storage.com/1.jpg?x=1&amp;y=2"></p><img src="https://other.com/2.jpg">'), {
    textHtml: "<p>안내</p>",
    images: ["https://s.public.blob.vercel-storage.com/1.jpg?x=1&y=2"],
  });
});

test("종류 설명은 맞는 상품에만 붙는다", () => {
  assert.equal(findProductGuide("가온 한라봉", "국내과일", "제주", "")?.name, "한라봉");
  assert.equal(findProductGuide("가정용 배", "국내과일", "국산", "")?.name, "배");
  const wrongProducts: [string, string][] = [
    ["알배기 배추", "농산물"], // "배"가 들어 있지만 배추다
    ["감자탕", "가공"],
    ["사과즙", "국내과일"],
    ["사과 배 선물세트", "선물세트"], // 여러 과일이 섞였다
    ["냉동 망고", "수입과일"],
  ];
  for (const [name, category] of wrongProducts) {
    assert.equal(findProductGuide(name, category, "국산", ""), null, name);
  }
  assert.equal(findProductGuide("백찰옥수수", "농산물", "국산", "중국산 냉동 백찰옥수수"), null);
});

test("제철은 우리나라에서 난 것이 확실할 때만 보여준다", () => {
  assert.equal(findProductGuide("설향딸기", "국내과일", "국내산", "")?.season, "1~5월");
  assert.equal(findProductGuide("설향딸기", "국내과일", null, "")?.season, undefined);
  assert.equal(findProductGuide("감자", "농산물", "수입(미국)", "")?.season, undefined);
});
