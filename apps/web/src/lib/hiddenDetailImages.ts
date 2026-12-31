// 화면에서 숨기는 상세 그림 목록과, 그 그림에만 적혀 있던 안내.
// 2026-12-31에 그림을 하나씩 열어 보고 적었다. 파일은 지우지 않으므로 줄을 지우면 다시 보인다.

export type StorageMethod = "냉장" | "냉동" | "실온";

export interface HiddenImageNote {
  storage: StorageMethod | null; // 보관 방법. 적혀 있지 않으면 null
  // 제주·도서산간 배송. "추가 배송비"는 금액이 적혀 있던 상품, 적혀 있지 않으면 null
  islandDelivery: "추가 배송비" | "배송 불가" | null;
}

// 아래 네 목록은 위의 사진을 이어 붙이고 표를 넣은 그림이다.
// "[제휴A]", "출고: 위탁", "오늘 출고되는"처럼 손님에게 맞지 않는 글자가 들어 있어 숨긴다.

// 냉장 보관이라고 적힌 그림
const CHILLED_IMAGES = [
  "cmyapqlko000bjs071ok7vnrp/manual-detail-1798673673724-cbm2e.jpg", // 레드향
  "cmyapqlup00ghjs0720mrtdgh/manual-detail-1798673107422-egibp.jpg", // 가온 한라봉
  "cmvve1fp80223l808o0q5x1w1/manual-detail-1797467384424-ci1vy.jpg", // 오렌지 대추방울토마토
  "cmxf9i3gw02acl00888brcx23/manual-detail-1797467949483-zg9bq.jpg", // 겨울 하우스수박
  "cmwflf4cc00jvjp085ksb3rw2/manual-detail-1797469344169-39seg.jpg", // 엔비 못난이
  "cmvzsytpv0001jp07dh54xddc/manual-detail-1797469728427-pwmjo.jpg", // 엔비 팬시
  "cmvzsytpv0002jp071at694wn/manual-detail-1797470004803-ej58v.jpg", // 엔비 정품
  "cmw1dyqn10001jw08b5upbuao/manual-detail-1797470096340-dnx6y.jpg", // 빨간사과 혼합과
  "cmwkttsgy0004jp07dj3bi0pw/manual-detail-1797472971530-6rr1e.jpg", // 설향딸기
  "cmwkttshq000mjp07prt4drin/manual-detail-1797473047676-3hat3.jpg", // 설향딸기
  "cmwwphlbr0004lb0815e18798/manual-detail-1797473999691-wmm2h.jpg", // 타이벡조생감귤
  "cmwwphlc10005lb080thjvmqf/manual-detail-1797474046344-ntdbj.jpg", // 써니트 한라봉
  "cmwwphlb90002lb08ijyo521d/manual-detail-1797474089703-8wqxv.jpg", // 금실딸기
  "cmxc6emev009rjk08ttqux0qn/manual-detail-1797474430975-5h9xk.jpg", // 설향딸기
  "cmy7ubrnh0008i4073pci7cu8/manual-detail-1798586403435-5novv.jpg", // 레드향
  "cmxf9i26z0005l008n69jyiv3/manual-detail-1797474745775-ma0jt.jpg", // 설향딸기
  "cmxf9i26p0003l00893kxj4lt/manual-detail-1797474777718-acf2s.jpg", // 용과
  "cmxf9i26z0006l008h46smkjp/manual-detail-1797475093796-im7sk.jpg", // 홍매향
  "cmy0oxjks000mjy08y38c0zys/manual-detail-1798673528035-fhowa.jpg", // 구좌 세척당근
  "cmw9uvuhv000fk308kz7q52v7/manual-detail-1797470988073-ti1dw.jpg", // 무우
  "cmw9uvugh0001k308hx5wu2l9/manual-detail-1797471229915-ynsyh.jpg", // 남해 보물초 시금치
  "cmwdkqrqs000el30857r0dus6/manual-detail-1797471560297-nbfgk.jpg", // 알배기 배추
  "cmwdkqrqf0006l308y25h1cz3/manual-detail-1797471705279-3kjjo.jpg", // 제주브로콜리
  "cmwdkqrpi0002l308uge4d1v1/manual-detail-1797472020823-usmzl.jpg", // 홍갓
  "cmwflf40l0005jp089q1huymg/manual-detail-1797472211319-rf7np.jpg", // 수수쌀
  "cmwflf419000gjp08uzesvp1y/manual-detail-1797472318460-pplx2.jpg", // 찰기장쌀
  "cmwflf3zt0002jp08fx3xwh59/manual-detail-1797472391017-olgrm.jpg", // 굼뱅이동부콩
  "cmwsxnz8e0059l207t04ivryq/manual-detail-1797472669620-zsib9.jpg", // 제주 콜라비
  "cmwkttshd0008jp07j3u5j0eg/manual-detail-1797472886574-1atyc.jpg", // 슈가그린대추방울토마토
  "cmxc6emjp00jbjk08rg1raek3/manual-detail-1797473623532-3balg.jpg", // 제주 세척 월동무
  "cmxc6emeu009pjk08fvm4ulzz/manual-detail-1797474293583-3n8xi.jpg", // 남해 노지 시금치
  "cmxc6emd0006djk08eflumev6/manual-detail-1797474336790-8u657.jpg", // ★행사★ 영코코넛
  "cmxf9i2bc007ml008ib2brm1d/manual-detail-1797474532321-cuxdk.jpg", // 제주 세척 햇 월동무
  "cmxc6em980004jk08u2zn8p1d/manual-detail-1797474651956-ac0c8.jpg", // 스테비아 파프리카
  "cmxc6em9p0009jk080mo2ynyh/manual-detail-1797474618243-gew4u.jpg", // 구좌당근
  "cmxtjklcd0001l908fqigy8wh/manual-detail-1798007038096-u4bq6.jpg", // 순비움쌀
  "cmxwvo2u00001jt083b83prjr/manual-detail-1797833971046-rnmep.jpg", // 양배추
  "cmxza9u0k0010l3085qaguh6g/manual-detail-1798006936378-mu7vo.jpg", // 흑대추방울토마토
  "cmxc6en0w01f9jk08nr813pfe/manual-detail-1797468534857-vmr8e.jpg", // 자숙홍게
  "cmwsxo1a9043rl207vqnsqeg3/manual-detail-1797465581075-m39a1.jpg", // 민물장어
  "cmxj1us8b01pjjq08xo3vl61g/manual-detail-1797468319180-rtb1l.jpg", // 각굴
  "cmvve1epe005il8084kyabroy/manual-detail-1797468915336-a1ffy.jpg", // 통영 깐 생굴
  "cmvve1emj0008l808eatbj48m/manual-detail-1797469596471-7vk0e.jpg", // 민물장어
  "cmwdkqrtn0051l308n2mgfi34/manual-detail-1797471414493-8n4vt.jpg", // 학꽁치회 필렛
  "cmwdkqrq20003l308u07zbjh0/manual-detail-1797471877404-exict.jpg", // 하프쉘
  "cmwsxnz5g0005l207q3xm3mj7/manual-detail-1797473728772-5ze2q.jpg", // 두절손질가자미
  "cmwsxnz4o0002l207rmfp3ycm/manual-detail-1797473870231-wuaox.jpg", // 자연산 바위굴
  "cmwtyf1wq0002l70895k2mz29/manual-detail-1797473957553-6vjxr.jpg", // 전복
  "cmxj1ur0w003gjq08u2f56x7q/manual-detail-1797474808414-ejjfu.jpg", // 각굴
  "cmxj1uqyp000rjq089lksdg7j/manual-detail-1797474911154-97pnh.jpg", // 홍게+새우세트
  "cmw434ek80002jm08kr3fl3wx/manual-detail-1797470607509-rllbw.jpg", // 대방어(초장세트 / 야채세트 각)
  "cmxqohf7z0008l408dg4texwa/manual-detail-1797475318199-2puzk.jpg", // 품질보장 각굴
  "cmxza9tyo0002l308r9cz871e/manual-detail-1798065648980-fs57v.jpg", // 물미역
  "cmw434ezq00qsjm0867e1z7rb/manual-detail-1797470761779-njuwn.jpg", // 대방어
  "cmwdkqs6h00s1l308x9vv7l0l/manual-detail-1797468609908-lrv1x.jpg", // 한돈 1+ 구이용 돼지앞다리
  "cmw9uvugh0002k308p0oquu5i/manual-detail-1797471076955-eooo4.jpg", // 무화살
  "cmwdkqrsz003ql308jykm84vh/manual-detail-1797474395283-u3j2j.jpg", // 한돈 1+ 수육용 돼지앞다리
  "cmwdkqrq30004l30819cq9bpz/manual-detail-1797471797337-cuyyt.jpg", // 수비드 통삼겹
  "cmxc6emcx0069jk086sjlvub0/manual-detail-1797474481697-on82y.jpg", // 한우 암소 1등급 등심
  "cmtxuu3rz0001l104g9elgz4u/manual-detail-1797119636252-g840b.jpg", // 배추김치
  "cmv23e6zh0002jt04uhgvk071/manual-detail-1797120299213-na80e.jpg", // 김치류
  "cmv79d0nm0005kz04s81op95g/manual-detail-1797120139522-x4c24.jpg", // 보쌈김치
  "cmv8ookf40004jy06ti8abth8/manual-detail-1797119880312-k9jgt.jpg", // 파김치
  "cmwmoxqyi0002kz07wwary47z/manual-detail-1797473459954-nf3zk.jpg", // 사과즙
  "cmxc6ema9000qjk08y7gh9k5o/manual-detail-1797475065795-zfcuu.jpg", // 반건시 선물세트
  "cmxc6em8k0002jk08i6pfxrox/manual-detail-1797474681983-0iofl.jpg", // 김치류
  "cmxqohf6k0001l408kpj90hp4/manual-detail-1797475290726-3efdb.jpg", // 함평 총각김치
  "cmxwvo2ud0003jt08btmxke3a/manual-detail-1797834868094-ho3tm.jpg", // 육개장
  "cmtgkkpgk02j9ukg4giwyk3ah/manual-detail-1798006792339-a1bnz.jpg", // 메주
  "cmxza9tz40005l308x2jt6d1k/manual-detail-1798006588122-ob7g4.jpg", // 떡국떡
  "cmy24fa2l000al0070x0vi0af/manual-detail-1798179126487-blque.jpg", // 무생채
  "cmxf9i3xy036pl008a8h7vqr0/manual-detail-1797466313107-7q6b5.jpg", // 자몽
  "cmwsxnzy801gul2072wq2in5x/manual-detail-1797468171048-r7jp9.jpg", // 레드자몽
  "cmw434fao01a8jm08t56q7ocx/manual-detail-1797468238939-1s0ew.jpg", // 애플망고
  "cmxf9i32y01k6l00871x0ujqd/manual-detail-1797468386832-c830t.jpg", // 용과
  "cmxf9i2wt017rl008jdq8ow1s/manual-detail-1797469499719-8qkb5.jpg", // 파인애플
  "cmw434ekr0003jm08youmo96o/manual-detail-1797470416692-arivt.jpg", // 페루 애플망고
  "cmwdkqrpi0001l308vt02ergv/manual-detail-1797472103179-7yd39.jpg", // 칠레 체리
  "cmwflf40c0003jp08d8pkx42j/manual-detail-1797472577589-qvva6.jpg", // 체리
  "cmwmoxqzh0009kz07s4y35845/manual-detail-1797475041931-ts18s.jpg", // (행사) 체리
  "cmy24fa7u0098l007tpe5omek/manual-detail-1798179044022-ms1d5.jpg", // 한라봉 선물세트
  "cmxqohf83000bl4083nhcvvh3/manual-detail-1798007423380-g1jvr.jpg", // 천혜향 선물세트
  "cmxqohf6l0002l40806ee61hd/manual-detail-1798007556768-vy4rv.jpg", // 레드향 선물세트
];

// 냉동 보관이라고 적힌 그림
const FROZEN_IMAGES = [
  "cmvsn3bn203eoi608j0kt7twd/manual-detail-1797466130760-p7hdt.jpg", // 시래기
  "cmvnik4oi0008ky08rifp9f3y/manual-detail-1797468762262-xxrdo.jpg", // 벌교 새꼬막
  "cmvnik4nq0001ky08z24j85fm/manual-detail-1797468837859-hkt00.jpg", // 자숙 꼬막살
  "cmw8thecx0003js08x9jkrb8q/manual-detail-1797470900725-gtg85.jpg", // 갑오징어
  "cmxc6em9i0006jk08dqs7zsf3/manual-detail-1797474591441-87e09.jpg", // 두절 손질 참가자미
  "cmxj1uqym000ojq084wvchsmn/manual-detail-1797474950020-jki2f.jpg", // 반건조참돔
  "cmvve1elt0001l808isnj00f2/manual-detail-1797469684085-susnk.jpg", // 과메기(야채세트)
  "cmw2s928c0008k007dy27ntjj/manual-detail-1797470189592-78tpz.jpg", // 한입 삼겹살
  "cmxc6em9h0005jk08ui11jjhe/manual-detail-1797474561553-khidh.jpg", // 뼈없는 국내산 돼지 갈비
  "cmy24fa1p0005l007js80yyb4/manual-detail-1798524873854-1tj6v.jpg", // 한입 삼겹
  "cmy24fa2x000ol007z7wpyan4/manual-detail-1798502187429-akwq6.jpg", // 뒷고기
  "cmy24fa1i0003l00758p1l6ig/manual-detail-1798524789759-8kybm.jpg", // 한입 갈매기살
  "cmtejqwjy0172uk3o50qh4ver/manual-detail-1797119387119-c12eg.jpg", // 김치순대
  "cmwtyf1xd0006l708hf96stv8/manual-detail-1797473915429-pgkyc.jpg", // 흑돼지 삼겹살
  "cmy0oxjkr000jjy08sx2tf39u/manual-detail-1798092802876-im0im.jpg", // 건오징어
  "cmy0oxjiz0001jy08qxbdmz9b/manual-detail-1798583857011-fn8wj.jpg", // 소불고기
  "cmxc6eodx045rjk08qd9dtedo/manual-detail-1797465956282-hqjed.jpg", // 반건시
  "cmy0oxjov007tjy08tlg944pd/manual-detail-1798066751906-yuwbp.jpg", // 냉동 동태
];

// 실온 보관이라고 적힌 그림
const ROOM_TEMPERATURE_IMAGES = [
  "cmvpsqpm90004l908afbufbcj/manual-detail-1797468989341-xuf47.jpg", // 불로초
  "cmvpsqpmu000al908v0g0qkhl/manual-detail-1797469057038-j5vvu.jpg", // 귤림원
  "cmxj1ury601b2jq08zvb6fi7s/manual-detail-1797469271100-1t2zc.jpg", // 흑대추방울토마토
  "cmxc6emf1009tjk08157ojz5l/manual-detail-1797474127880-92yoz.jpg", // 조생귤
  "cmxp95piq000ol908fxiax8q1/manual-detail-1797475238931-o3nvb.jpg", // 대봉감 혼합과
  "cmw2s927y0005k007apzz1at2/manual-detail-1797475185381-q5ie2.jpg", // (행사) 샤인머스켓
  "cmwsxnz5s0006l2073qs56t2r/manual-detail-1797473819109-h6x68.jpg", // 가정용 스테비아 감자
  "cmxj1uug604u5jq08b0abgl58/manual-detail-1797465190329-itxjo.jpg", // 곱창김
  "cmw434el50007jm08mk5iqvt9/manual-detail-1797470331632-qvr8o.jpg", // 구운계란 대란
  "cmw1dyrzr02eojw081gv2ipyc/manual-detail-1797467306697-91vw6.jpg", // 바나나
  "cmvpsqpnh000yl9089fmdmnv5/manual-detail-1798179540832-8y3lg.jpg", // 정품 아보카도(190g이상)
  "cmvve1em20004l808vxigo5cq/manual-detail-1797469421295-fcm3d.jpg", // 바나나
];

// 보관 방법이 없거나 상품 이름과 맞지 않는 그림
const NO_STORAGE_IMAGES = [
  "cmy24fa3s002bl007t5kj3olx/manual-detail-1798179418815-hekg5.jpg", // 양념게장
  "cmy24fa2n000dl0070t1es9at/manual-detail-1798179375955-o17cm.jpg", // 간장게장
  "cmv8ookia004vjy060anyb407/manual-detail-1797121747401-9eg6f.jpg", // 흰다리새우
  "cmthdow0c034zukf8xv1jb8hb/manual-detail-1797118270209-82p6r.jpg", // 건조호랑이콩
  "cmy99hj7y02u0jt08s2zb7cli/manual-detail-1798587178235-ol8rs.jpg", // [1월4일 순차출고] 송화고버섯
  "cmurny0jx0034l304x5cbujrd/manual-detail-1797119110423-7fca0.jpg", // 1++등급 육회
  "cmurny0jx0033l3042gcsz22k/manual-detail-1797118900593-zwfra.jpg", // 1등급 육회
  "cmurny0hw0006l304d5u5kaut/manual-detail-1797118572094-t74r3.jpg", // 1등급 육회(소스포함)
  "cmv23e78n00eojt049ppvkzjw/manual-detail-1797119301018-y1bs4.jpg", // 1++등급 육회(소스 포함)
  "cmv79d0nr000bkz0406hd6ngw/manual-detail-1797120533376-l2m1z.jpg", // 1등급 차돌박이
  "cmv79d0mv0002kz04a5mpucu6/manual-detail-1797120747630-hjigm.jpg", // 한우 육회&차돌박이 세트
  "cmthdovpc0308ukf86mavkfwn/manual-detail-1797120975004-xnf8l.jpg", // 천연벌꿀(아카시아) 2.4kg
  "cmtejkv1g00houk3oh3bh8x5p/manual-detail-1797121270720-0btml.jpg", // 사양벌꿀
  "cmv8ookfm000djy06br9qnxfr/manual-detail-1797120010947-c41qs.jpg", // 함평 김치 시리즈
  "cmxtjkldx000gl908omp9wtry/manual-detail-1797653067383-c7kwq.jpg", // 알배기 암꽃게(냉동)
  "cmxqohf720003l408236ilovh/manual-detail-1797462831087-9x5h1.jpg", // 생굴 겉절이
];

// 맨 위 사진이나 다른 상세 그림과 내용이 같고 주소만 다른 그림
const REPEATED_DETAIL_IMAGES = [
  "cmtgkfmid01x6ukg467sob8u0/desc-1788623840680-0.jpg", // 레몬
  "cmtejrrvp01asuk3o1uei44s6/manual-detail-1797466461455-61z4q.jpg", // 스테비아 대추방울토망고
  "cmthdowcg039sukf8b99rilry/desc-1788623666004-0.jpeg", // 파래김
  "cmthdow3y0367ukf86uawr569/desc-1788623663609-0.jpeg", // 구운곱창김
  "cmtxuu48500pbl104nfibmu9r/detail-3-19ca7a1237.jpg", // 해남 햇 꿀고구마
  "cmteju8pc01q9uk3o891fp427/desc-1788633893804-0.jpeg", // 양파
  "cmtejgylz0000uk3op94tfqem/manual-detail-1797466100561-zuvgx.jpg", // 대추방울토마토 B
  "cmtejp0mm00zmuk3osikev33d/manual-detail-1788702011104-b37k5.jpg", // 머스크 메론 B
  "cmtejgylz0000uk3op94tfqem/manual-detail-1797466101963-w1got.jpg", // 대추방울토마토 B
  "cmtejp0mm00zmuk3osikev33d/manual-detail-1788702013467-u7gij.jpg", // 머스크 메론 B
  "cmtejlujr00mouk3oz8dmi2j0/manual-detail-1788381202711-gwilv.jpg", // 급냉 초당옥수수 / 노랑이
  "cmtejlujr00mouk3oz8dmi2j0/manual-detail-1788381201203-0wdja.jpg", // 급냉 초당옥수수 / 노랑이
  "cmtejrrvp01asuk3o1uei44s6/manual-detail-1797466459009-fxac1.jpg", // 스테비아 대추방울토망고
  "cmurny15r015fl3049gs4p4yr/manual-detail-1797465327903-xyqoi.jpg", // 대추방울토마토
  "cmtejgylz0000uk3op94tfqem/manual-detail-1797466101124-47zcz.jpg", // 대추방울토마토 B
  "cmtejs0kk01bluk3ozs0h6u96/manual-detail-1788381685317-4z0zo.jpg", // 절임류
  "cmtejrrvp01asuk3o1uei44s6/manual-detail-1797466460028-bnh70.jpg", // 스테비아 대추방울토망고
  "cmtejp0mm00zmuk3osikev33d/manual-detail-1788702012304-yaeaj.jpg", // 머스크 메론 B
  "cmtejp0mm00zmuk3osikev33d/manual-detail-1788702010166-c8947.jpg", // 머스크 메론 B
  "cmtgkju3102fcukg4z8ih3qse/manual-detail-1788382774147-5wxee.jpg", // 곶감호두말이
  "cmtgkju3102fcukg4z8ih3qse/manual-detail-1788382775098-3jh98.jpg", // 곶감호두말이
  "cmtejqfu50151uk3odxmegxtb/manual-detail-1788314473435-r6e5l.jpg", // 족발편육
];

// 위 그림 가운데 "제주·도서산간 배송 불가"라고 적힌 것
const ISLAND_DELIVERY_BLOCKED_IMAGES = new Set([
  "cmy0oxjov007tjy08tlg944pd/manual-detail-1798066751906-yuwbp.jpg", // 냉동 동태
  "cmxtjkldx000gl908omp9wtry/manual-detail-1797653067383-c7kwq.jpg", // 알배기 암꽃게(냉동)
  "cmxqohf720003l408236ilovh/manual-detail-1797462831087-9x5h1.jpg", // 생굴 겉절이
]);

// 추가 배송비 금액이 적혀 있지 않은 그림. 나머지 표 그림에는 모두 제주 3,000원, 도서산간 6,000원이라고 적혀 있다
const NO_ISLAND_FEE_IMAGES = new Set([...REPEATED_DETAIL_IMAGES, "cmxc6emf1009tjk08157ojz5l/manual-detail-1797474127880-92yoz.jpg"]); // 조생귤

// 상품 사진끼리 내용이 같은 것. 상세정보에서만 빼고 맨 위 사진 칸에는 그대로 둔다
const REPEATED_PHOTOS = new Set([
  "cmxc6em9p0009jk080mo2ynyh/manual-thumb-1797123474905-rpxz1.jpg", // 구좌당근
  "cmwsxnz5g0005l207q3xm3mj7/manual-thumb-1797123440534-1xgtf.jpg", // 두절손질가자미
  "cmthdowcg039uukf8l0cl1nx6/thumb-4.jpg", // 잡육
  "cmthdovcd02uoukf8o8674d9q/thumb-2.jpg", // 폭립
]);

const STORAGE_BY_IMAGE = new Map<string, StorageMethod | null>([
  ...CHILLED_IMAGES.map((name) => [name, "냉장"] as const),
  ...FROZEN_IMAGES.map((name) => [name, "냉동"] as const),
  ...ROOM_TEMPERATURE_IMAGES.map((name) => [name, "실온"] as const),
  ...NO_STORAGE_IMAGES.map((name) => [name, null] as const),
  ...REPEATED_DETAIL_IMAGES.map((name) => [name, null] as const),
]);

/** 주소의 마지막 두 부분(상품 번호/파일 이름)을 돌려준다. 이 이름으로 목록에서 찾는다. */
function getImageName(url: string): string {
  return url.split("/").slice(-2).join("/");
}

/**
 * 숨기는 그림인지 보고, 그림에만 적혀 있던 안내를 돌려준다.
 *
 * 받는 값: url - 상세 그림 주소
 * 돌려주는 값: 보관 방법과 제주·도서산간 배송 안내. 숨기는 그림이 아니면 null
 */
export function findHiddenImageNote(url: string): HiddenImageNote | null {
  const imageName = getImageName(url);
  const storage = STORAGE_BY_IMAGE.get(imageName);
  if (storage === undefined) return null;

  if (ISLAND_DELIVERY_BLOCKED_IMAGES.has(imageName)) return { storage, islandDelivery: "배송 불가" };
  return { storage, islandDelivery: NO_ISLAND_FEE_IMAGES.has(imageName) ? null : "추가 배송비" };
}

/** 앞에 나온 사진과 내용이 같은 사진인지 알려준다. 받는 값은 사진 주소다. */
export function isRepeatedPhoto(url: string): boolean {
  return REPEATED_PHOTOS.has(getImageName(url));
}
