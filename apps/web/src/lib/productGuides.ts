// 과일·채소 종류별 모양, 맛, 제철, 보관법.
// 공공기관 자료에서 확인한 것만 적는다. 확인하지 못한 칸은 비워 두면 화면에도 나오지 않는다.
// 건강 효과, 당도 숫자는 적지 않는다. sources는 근거를 다시 볼 때 쓰는 주소다.

export interface ProductGuide {
  name: string;
  shape?: string; // 모양
  taste?: string; // 맛과 식감
  season?: string; // 우리나라에서 나는 철. 수입 상품에는 보여주지 않는다
  care?: string; // 보관과 먹는 법
  sources: string[];
}

interface GuideEntry extends ProductGuide {
  namePattern: RegExp; // 상품 이름에 이 글자가 있으면 그 종류로 본다
}

const FOODNURI = "https://www.foodnuri.go.kr/portal/bbs"; // 농식품정보누리(농식품부)
const NONGSARO = "http://www.nongsaro.go.kr/mfood/kfi/foodMonth/view?menuId=PS03924&tabCode=1&dtlCode=2"; // 농사로(농촌진흥청)
const FRUIT_STORAGE_NEWS =
  "https://www.rda.go.kr/board/board.do?boardId=farmprmninfo&prgId=day_farmprmninfoEntry&mode=updateCnt&dataNo=100000790713"; // 농촌진흥청 과일 보관법(2023-09-27)
const CITRUS_SEASON = "https://www.rda.go.kr/middlePopOpenPopNongsaroDBView.do?no=1825";
const CITRUS_TASTE = "https://v.daum.net/v/20250322080026279";

const GUIDES: GuideEntry[] = [
  {
    name: "한라봉",
    namePattern: /한라봉/,
    shape: "꼭지가 봉우리처럼 볼록해요",
    taste: "새콤달콤하고 향이 진해요",
    season: "1~3월",
    care: "실온에 잠시 두었다가 냉장해서 드시면 더 맛있어요.",
    sources: [CITRUS_SEASON, CITRUS_TASTE, `${FOODNURI}/B0000299/view.do?nttId=234864&menuNo=300106`],
  },
  {
    name: "천혜향",
    namePattern: /천혜향/,
    shape: "납작하고 껍질이 매끄럽고 얇아요",
    taste: "신맛이 적고 순하며 과즙이 많아요",
    season: "2~3월",
    care: "햇빛이 들지 않는 서늘한 곳에 두세요. 오래 두고 드실 때는 하나씩 신문지에 싸서 냉장해 주세요.",
    sources: [CITRUS_SEASON, CITRUS_TASTE, "https://www.korea.kr/news/healthView.do?newsId=148911326"],
  },
  {
    name: "레드향",
    namePattern: /레드향/,
    shape: "납작하고 껍질과 속에 붉은빛이 돌아요",
    taste: "신맛이 적고 알맹이가 굵어요",
    season: "1~2월",
    care: "받은 뒤 실온에 1~2일 두었다가 드시면 더 맛있어요.",
    sources: [CITRUS_SEASON, CITRUS_TASTE, `${FOODNURI}/B0000283/view.do?nttId=227335&menuNo=300063`],
  },
  {
    name: "감귤",
    namePattern: /감귤|조생귤|노지귤|타이벡/,
    taste: "새콤달콤하고 과즙이 많아요",
    season: "10월~3월",
    care: "오래 두면 무르거나 곰팡이가 생기기 쉬워요. 바람이 잘 통하는 시원한 곳에 두고 빨리 드세요.",
    sources: [`${FOODNURI}/B0000283/view.do?nttId=219815&menuNo=300063`],
  },
  {
    name: "사과",
    namePattern: /사과|부사(?!이)|홍로/,
    care: "다른 과일을 빨리 무르게 하니 비닐이나 신문지에 따로 싸서 냉장해 주세요. 흐르는 물에 꼼꼼히 씻어 드세요.",
    sources: [`${NONGSARO}&cntntsNo=98818&month=09`, FRUIT_STORAGE_NEWS],
  },
  {
    name: "배",
    // "배추", "재배"처럼 다른 낱말 속의 글자와 헷갈리지 않게 따로 떨어진 "배"만 찾는다
    namePattern: /(^|[\s(\]])(신고배|나주배|배)(?=$|[\s)])/,
    taste: "물이 많고 시원해요",
    care: "마르지 않게 젖은 종이로 감싼 뒤 비닐에 넣어 냉장해 주세요. 사과와는 따로 두는 것이 좋아요.",
    sources: [`${NONGSARO}&cntntsNo=203100&month=10`],
  },
  {
    name: "딸기",
    namePattern: /딸기/,
    season: "1~5월",
    care: "꼭지를 떼지 말고 비닐을 덮어 냉장해 주세요. 물에 닿으면 쉽게 상하니 드시기 직전에 씻고, 되도록 빨리 드세요.",
    sources: [
      `${FOODNURI}/B0000283/view.do?nttId=219823&menuNo=300063`,
      "https://nongsaro.go.kr/portal/ps/psz/psza/contentSub.ps?menuId=PS03796&sSeCode=374004&cntntsNo=101912",
    ],
  },
  {
    name: "샤인머스켓",
    namePattern: /샤인\s*머스[켓캣]/,
    shape: "껍질째 먹는 포도예요",
    taste: "아삭하고 머스켓 향이 나요",
    care: "씻지 말고 한 송이씩 신문지에 싸서 냉장해 주세요. 드시기 전에 송이째 물에 1분쯤 담갔다가 흐르는 물에 헹구세요.",
    sources: [
      "https://rda.go.kr/board/board.do?boardId=farmlcltinfo&currPage=36&dataNo=100000805287&mode=updateCnt&prgId=day_farmlcltinfoEntry",
      `${FOODNURI}/B0000284/view.do?nttId=233723&menuNo=300054`,
    ],
  },
  {
    name: "단감",
    namePattern: /단감/,
    season: "10~11월",
    care: "따뜻한 곳에서는 쉽게 물러져요. 비닐에 넣어 막은 뒤 냉장하고, 드시기 직전에 씻으세요.",
    sources: [`${NONGSARO}&cntntsNo=98877&month=10`],
  },
  {
    name: "참외",
    namePattern: /참외/,
    taste: "달콤한 향이 나고 아삭해요",
    season: "6~8월",
    care: "비닐에 넣어 막은 뒤 냉장하고, 깨끗이 씻어 껍질을 벗겨 드세요.",
    sources: [
      `${NONGSARO}&cntntsNo=201429&month=07`,
      `${FOODNURI}/B0000283/view.do?nttId=219900&menuNo=300063`,
    ],
  },
  {
    name: "레몬",
    namePattern: /레몬/,
    care: "실온에서 1~2주 둘 수 있어요. 지퍼백에 담아 냉장하면 더 오래 두고 쓸 수 있어요.",
    sources: [`${FOODNURI}/B0000283/view.do?nttId=219818&menuNo=300063`],
  },
  {
    name: "망고",
    namePattern: /망고(?!스틴)/,
    care: "실온에서 3~4일 익히면 단맛이 진해져요. 먹기 좋게 익으면 신문지에 싸서 냉장해 주세요.",
    sources: [FRUIT_STORAGE_NEWS],
  },
  {
    name: "키위",
    namePattern: /키위|참다래/,
    care: "실온에 두고 익혀 주세요. 눌렀을 때 살짝 들어가면 먹기 좋은 때예요. 다 익은 것은 냉장해 주세요.",
    sources: [FRUIT_STORAGE_NEWS],
  },
  {
    name: "토마토",
    namePattern: /토마토/,
    care: "덜 익은 것은 햇빛을 피해 실온에 두세요. 충분히 익으면 냉장하고, 꼭지 쪽까지 흐르는 물에 씻어 드세요.",
    sources: [
      `${FOODNURI}/B0000284/view.do?nttId=219162&menuNo=300054`,
      `${NONGSARO}&cntntsNo=200784&month=03`,
    ],
  },
  {
    name: "고구마",
    namePattern: /고구마/,
    season: "9~10월",
    care: "차가운 곳에서는 마르거나 상하기 쉬워요. 냉장고에 넣지 말고 실온에 두세요.",
    sources: [`${FOODNURI}/B0000283/view.do?nttId=219875&menuNo=300063`],
  },
  {
    name: "감자",
    namePattern: /감자/,
    season: "6~10월",
    care: "바람이 잘 통하는 서늘하고 어두운 곳에 두세요. 싹이 났으면 조리하기 전에 반드시 도려내세요.",
    sources: [
      `${FOODNURI}/B0000283/view.do?nttId=219856&menuNo=300063`,
      `${FOODNURI}/B0000284/view.do?nttId=219162&menuNo=300054`,
    ],
  },
  {
    name: "찰옥수수",
    namePattern: /찰옥수수/,
    taste: "쫀득해요",
    season: "7~9월",
    sources: [`${FOODNURI}/B0000283/view.do?nttId=219869&menuNo=300063`],
  },
];

// 생것이 아니면 보관법과 맛이 달라진다. 이런 상품에는 설명을 붙이지 않는다
const NOT_FRESH =
  /즙|말랭이|말린|건조|칩|잼|청(?=$|\s)|죽|탕|찌개|전골|가루|분말|냉동|급냉|효소|액기스|절임|김치|무침|튀김|떡|빵|과자|스테비아|아이스|퓨레|주스용|쥬스용/;
const FRESH_CATEGORIES = ["국내과일", "수입과일", "농산물", "선물세트"];
const IMPORTED = /수입|중국|미국|칠레|호주|뉴질랜드|베트남|태국|필리핀|페루|이스라엘|남아공|스페인|이집트|대만|일본|캐나다|멕시코/;

/**
 * 상품에 맞는 종류 설명을 찾는다.
 *
 * 받는 값: productName - 상품 이름, categoryName - 분류 이름, origin - 원산지(모르면 null),
 *          description - 공급사 설명("냉동상품"처럼 상태가 여기에만 적힌 상품이 있다)
 * 돌려주는 값: 종류 설명. 확인된 설명이 없거나, 생것이 아니거나, 여러 과일이 섞인 상품이면 null
 */
export function findProductGuide(
  productName: string,
  categoryName: string | null | undefined,
  origin: string | null,
  description: string
): ProductGuide | null {
  if (!categoryName || !FRESH_CATEGORIES.includes(categoryName)) return null;
  if (NOT_FRESH.test(productName) || /냉동|건조/.test(description)) return null;

  const matchedGuides = GUIDES.filter((guide) => guide.namePattern.test(productName));
  if (matchedGuides.length !== 1) return null;

  const { name, shape, taste, season, care, sources } = matchedGuides[0];
  // 수입품이거나 원산지를 모르거나 하우스 재배면 우리나라 제철과 맞지 않을 수 있다
  const isSeasonCertain = Boolean(origin) && !IMPORTED.test(`${origin} ${productName} ${description}`) && !/하우스/.test(productName);
  return { name, shape, taste, season: isSeasonCertain ? season : undefined, care, sources };
}
