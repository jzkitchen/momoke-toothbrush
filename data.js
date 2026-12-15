/*
 * 萌可刷牙 — 資料檔（唯一的卡片資料來源）
 * ---------------------------------------------------------------
 * 第一季共 81 張：24 萌可 + 5 公主 + 52 劇照。
 * 第二季共 74 張：20 萌可 + 2 公主 + 52 劇照。第一季集齊後開放，鬧鬧萌可變成幸福萌可（第二季第 1 張，直接送）。
 * 第三季《閃亮寶石》共 76 張：20 萌可 + 4 公主 + 52 劇照。第二季集齊後開放，進度 0/76，不贈卡；第一次刷牙才抽愛心萌可。
 * 第四季《魔法鑰匙》共 79 張：21 萌可 + 6 公主 + 52 劇照。第三季集齊後開放，進度 0/79，不贈卡；第一次刷牙才抽愛心萌可。
 * 第五季《魔法甜心》共 79 張：22 萌可 + 5 公主 + 52 劇照。第四季集齊後開放，進度 0/79，不贈卡；第一次刷牙才抽愛心萌可。
 * 畫冊晶片標題（用戶確認）：s1 奇妙萌可、s2 奇妙萌可第二季、s3 閃亮寶石、s4 魔法鑰匙、s5 魔法甜心。
 * 要更換圖片：
 *   1. 把圖片放進 img/s1/、img/princess/ 或 img/stills/（檔名見 README.md）
 *   2. 在下面對應項目設定 img（例如 "img/stills/ep01_a.jpg"）；沒有圖片時為 null
 *   3. 把 sw.js 裡的 VERSION 加一（例如 "v5" → "v6"），並把本檔的 version 改成同一個數字，讓已安裝的 App 更新快取
 * img 為 null 或圖片載入失敗時，App 會顯示「圖片準備中」的空白卡片。
 *
 * 欄位：
 *   id       唯一代號（不可更改，已收集的紀錄靠它對應）
 *   season   "s1" / "s2" …
 *   type     "momoke" | "princess" | "still"   → 畫冊分頁：萌可 / 公主 / 劇照
 *   category （只限萌可）"royal" 皇室萌可 | "magic" 魔方萌可 | "gem" 寶石萌可 | "key" 鑰匙萌可 | "dessert" 甜心萌可 | "legend" 傳奇萌可 | "villain" 反派萌可
 *   princess （只限皇室萌可）對應公主的 id
 *   royal    （只限公主）對應單一皇室萌可的 id；royals（只限多搭檔合體公主）對應搭檔 id 陣列
 *   ep       （只限劇照）集數
 *   img      圖片路徑（相對於 index.html），沒有圖片時為 null
 *   name     顯示名稱
 *   blurb    簡短介紹（可為空字串）
 *   intro    （只限劇照）畫面說明
 *   （劇照的 name / intro 只是資料，App 不會顯示。畫冊格子只顯示「第 N 集」。檢視、獲得卡片和刷牙輪播分兩行：第一行「第 N 集」，第二行「〈官方集名〉」（集名取 blurb「第N集〈標題〉」括號內的原文）。見 logic.js 的 stillGridCaption / stillCaption 與 app.js 的 shown()）
 */
(function (root) {
  var DATA = {
    // App 版本（主頁底部的小字）。每次更新時，這裡和 sw.js 的 VERSION 一起加一（兩者必須相同，tests/draw.test.js 會檢查）
    version: "v25",

    // 萬聖節期間覆寫（每年 10 月 28–31 日，以 Asia/Hong_Kong 日曆判斷；見 logic.js isHalloween / songFor）：
    // 首頁吉祥物改官方專輯封面；首頁音樂與刷牙音樂都改播萬聖節歌。其他日子不變。
    halloween: {
      music: { src: "audio/halloween.m4a", type: "audio/mp4", title: "萬聖節歌", duration: 88.5 },
      mascot: { src: "img/halloween/album_cover.jpg", alt: "萬聖節愛心萌可" }
    },

    // 聖誕期間覆寫（每年 12 月 12–27 日，以 Asia/Hong_Kong 日曆判斷；見 logic.js isChristmas / christmasFor / songFor）。
    // 每個香港日分早上（00:00–11:59）與晚上（12:00–23:59）。曲目與封面按預先排好的 32 個時段綁定
    // （seed 20261212，不是每次開啟隨機重抽）。同一時段內首頁與刷牙播同一首，吉祥物用該首的封面。
    // 其他日子不變。與萬聖節（10/28–10/31）日期不重疊。
    christmas: {
      seed: 20261212,
      timezone: "Asia/Hong_Kong",
      tracks: {
        carol_song: {
          music: { src: "audio/christmas/carol_song.m4a", type: "audio/mp4", title: "聖誕頌歌", duration: 103.6 },
          mascot: { src: "img/christmas/carol_song_cover.jpg", alt: "聖誕頌歌封面" }
        },
        teeniepingmas: {
          music: { src: "audio/christmas/teeniepingmas.m4a", type: "audio/mp4", title: "萌可聖誕", duration: 105.4 },
          mascot: { src: "img/christmas/teeniepingmas_cover.jpg", alt: "萌可聖誕封面" }
        },
        secret_christmas: {
          music: { src: "audio/christmas/secret_christmas.m4a", type: "audio/mp4", title: "秘密聖誕", duration: 106.7 },
          mascot: { src: "img/christmas/secret_christmas_cover.jpg", alt: "秘密聖誕封面" }
        }
      },
      slots: [
        { month: 12, day: 12, period: "morning", track_id: "teeniepingmas" },
        { month: 12, day: 12, period: "evening", track_id: "teeniepingmas" },
        { month: 12, day: 13, period: "morning", track_id: "carol_song" },
        { month: 12, day: 13, period: "evening", track_id: "teeniepingmas" },
        { month: 12, day: 14, period: "morning", track_id: "secret_christmas" },
        { month: 12, day: 14, period: "evening", track_id: "secret_christmas" },
        { month: 12, day: 15, period: "morning", track_id: "carol_song" },
        { month: 12, day: 15, period: "evening", track_id: "teeniepingmas" },
        { month: 12, day: 16, period: "morning", track_id: "carol_song" },
        { month: 12, day: 16, period: "evening", track_id: "secret_christmas" },
        { month: 12, day: 17, period: "morning", track_id: "secret_christmas" },
        { month: 12, day: 17, period: "evening", track_id: "carol_song" },
        { month: 12, day: 18, period: "morning", track_id: "carol_song" },
        { month: 12, day: 18, period: "evening", track_id: "teeniepingmas" },
        { month: 12, day: 19, period: "morning", track_id: "secret_christmas" },
        { month: 12, day: 19, period: "evening", track_id: "teeniepingmas" },
        { month: 12, day: 20, period: "morning", track_id: "teeniepingmas" },
        { month: 12, day: 20, period: "evening", track_id: "carol_song" },
        { month: 12, day: 21, period: "morning", track_id: "carol_song" },
        { month: 12, day: 21, period: "evening", track_id: "carol_song" },
        { month: 12, day: 22, period: "morning", track_id: "secret_christmas" },
        { month: 12, day: 22, period: "evening", track_id: "teeniepingmas" },
        { month: 12, day: 23, period: "morning", track_id: "secret_christmas" },
        { month: 12, day: 23, period: "evening", track_id: "secret_christmas" },
        { month: 12, day: 24, period: "morning", track_id: "teeniepingmas" },
        { month: 12, day: 24, period: "evening", track_id: "teeniepingmas" },
        { month: 12, day: 25, period: "morning", track_id: "secret_christmas" },
        { month: 12, day: 25, period: "evening", track_id: "carol_song" },
        { month: 12, day: 26, period: "morning", track_id: "carol_song" },
        { month: 12, day: 26, period: "evening", track_id: "secret_christmas" },
        { month: 12, day: 27, period: "morning", track_id: "carol_song" },
        { month: 12, day: 27, period: "evening", track_id: "teeniepingmas" }
      ]
    },
    seasons: [
      {
        id: "s1",
        name: "奇妙萌可",
        open: true,
        total: 81,
        first: ["s1-m-01", "s1-p-01"],   // 第 1、2 次捕捉固定
        finalItem: "s1-m-24",            // 最後一張（第 81 張）：鬧鬧萌可
        completeTitle: "恭喜集齊奇妙萌可！",
        mascot: { src: "img/s1/01_aixin.jpg", alt: "愛心萌可" },
        // 音樂（檔案會自動加入離線快取 sw.js）：
        //   op   刷牙音樂：這一季的主題曲（片頭曲，有人聲），刷牙時循環播放
        //   home 首頁音樂：主題曲的純音樂版（沒有人聲），主頁小聲循環播放；沒有 home 時主頁改播這一季的 op
        music: {
          op: { src: "audio/s1_op.m4a", type: "audio/mp4", title: "捕萌少女", duration: 55.0 },
          home: { src: "audio/s1_home.m4a", type: "audio/mp4", title: "捕萌少女", instrumental: true, duration: 56.6 }
        }
      },
      {
        // 第二季：第一季集齊（81 張）後才開放（logic.js seasonUnlocked / applyUnlocks）。
        // transform：集齊第一季後，鬧鬧萌可變成幸福萌可 → 第二季第 1 張（s2-m-01）直接送給她（不用刷牙）。
        // first：第 1 張固定；下一次刷牙依皇室→公主規則出陽光公主；神聖公主在其餘非最終卡集齊後（妖妖前最後）；
        // finalItem（妖妖萌可）放最後（第 74 張）。抽卡見 logic.js drawNextS2。
        id: "s2",
        name: "奇妙萌可第二季",
        open: true,
        total: 74,
        first: ["s2-m-01"],
        finalItem: "s2-m-20",            // 最後一張（第 74 張）：妖妖萌可
        completeTitle: "恭喜集齊奇妙萌可第二季！",
        lockedText: "奇妙萌可第二季 敬請期待", // 第一季未集齊時，畫冊的第二季分頁顯示這句
        transform: { from: "s1-m-24", to: "s2-m-01" },
        mascot: { src: "img/s2/01_xingfu_v2.jpg", alt: "幸福萌可" },
        // 第二季的主題曲未有檔案：未有歌的季度會沿用最近一季的歌（logic.js songFor）。之後加入：放進 audio/（例如 audio/s2_op.m4a），改成
        //   music: { op: { src: "audio/s2_op.m4a", type: "audio/mp4", title: "歌名", duration: 秒數 },
        //            home: { src: "audio/s2_home.m4a", type: "audio/mp4", title: "歌名", instrumental: true, duration: 秒數 } }  // home 可省略
        music: null
      },
      {
        // 第三季《閃亮寶石》：第二季集齊（74 張）後才開放（logic.js seasonUnlocked）。沒有 transform：不贈卡、不顯示「變成」。
        // 畫冊從 0/76 開始。first：第一次刷牙才抽出愛心萌可；下一張依皇室→公主出鑽石公主。
        // 笑笑／信信／贊贊（不在 first 的皇室萌可）偏早，並在 earlyWindow 張內連同公主出完；
        // 其餘寶石萌可與劇照在中段平均抽；finalItem（奉獻萌可）放最後（第 76 張）。抽卡見 logic.js drawNextS3。
        id: "s3",
        name: "閃亮寶石",
        open: true,
        total: 76,
        first: ["s3-m-01"],
        earlyWindow: 24,                 // 第 24 張前出完笑笑、信信、贊贊和對應公主
        finalItem: "s3-m-20",            // 最後一張（第 76 張）：奉獻萌可
        completeTitle: "恭喜集齊閃亮寶石！",
        lockedText: "閃亮寶石 敬請期待",   // 第二季未集齊時，畫冊的第三季選項顯示這句
        mascot: { src: "img/s3_gem/00_aixin_gem.jpg", alt: "愛心萌可（閃亮寶石）" },
        // 刷牙播片頭曲（有人聲）；首頁播片尾曲純音樂（短循環）。萬聖節與聖誕期間仍由 logic.js songFor 覆寫。
        music: {
          op: { src: "audio/s3_gem_op.m4a", type: "audio/mp4", title: "閃亮寶石", duration: 55.8 },
          home: { src: "audio/s3_gem_ed.m4a", type: "audio/mp4", title: "閃亮寶石", instrumental: true, duration: 20.0 }
        }
      },
      {
        // 第四季《魔法鑰匙》：第三季集齊（76 張）後才開放（logic.js seasonUnlocked）。沒有 transform：不贈卡、不顯示「變成」。
        // 畫冊從 0/79 開始。first：第一次刷牙才抽出愛心萌可；下一張依皇室→公主出花神公主。
        // 好好／熱情／誠實（early）偏早，並在 earlyWindow 張內連同公主出完；幸運不在這組。
        // 幸運與鑰匙萌可、剩下的劇照在窗口之後平均抽，暮光公主緊接幸運。
        // 迷宮公主不進普通池，留到其餘非最終卡集齊後（奉獻前最後）；finalItem（奉獻萌可）放最後（第 79 張）。抽卡見 logic.js drawNextS4。
        id: "s4",
        name: "魔法鑰匙",
        open: true,
        total: 79,
        first: ["s4-m-00"],
        earlyWindow: 24,                 // 第 24 張前出完好好、熱情、誠實和雪花、太陽、彩雲
        finalItem: "s4-m-20",            // 最後一張（第 79 張）：奉獻萌可
        completeTitle: "恭喜集齊魔法鑰匙！",
        lockedText: "魔法鑰匙 敬請期待",   // 第三季未集齊時，畫冊的第四季選項顯示這句
        mascot: { src: "img/s4/00_aixin_s3.jpg", alt: "愛心萌可（魔法鑰匙）" },
        // 刷牙播片頭曲（有人聲）；首頁播片尾曲純音樂（短循環）。萬聖節與聖誕期間仍由 logic.js songFor 覆寫。
        music: {
          op: { src: "audio/s4_op.m4a", type: "audio/mp4", title: "魔法鑰匙", duration: 57.934 },
          home: { src: "audio/s4_ed.m4a", type: "audio/mp4", title: "魔法鑰匙", instrumental: true, duration: 18.088 }
        }
      },
      {
        // 第五季《魔法甜心》：第四季集齊（79 張）後才開放（logic.js seasonUnlocked）。沒有 transform：不贈卡、不顯示「變成」。
        // 畫冊從 0/79 開始。first：第一次刷牙才抽出愛心萌可；下一張依皇室→公主出甜心公主。
        // 綿綿／軟軟／閃閃（early）偏早，並在 earlyWindow 張內連同公主出完；甜甜／酸酸與 15 隻甜心萌可留在窗口之後。
        // 甜甜與酸酸兩位皆集齊時，下一張立即抽出夢幻彩虹公主；finalItem（泡泡萌可）放最後（第 79 張）。抽卡見 logic.js drawNextS5。
        id: "s5",
        name: "魔法甜心",
        open: true,
        total: 79,
        first: ["s5-m-00"],
        earlyWindow: 24,                 // 第 24 張前出完綿綿、軟軟、閃閃和棉花糖、果凍、冰淇淋公主
        finalItem: "s5-m-06",            // 最後一張（第 79 張）：泡泡萌可
        completeTitle: "恭喜集齊魔法甜心！",
        lockedText: "魔法甜心 敬請期待",   // 第四季未集齊時，畫冊的第五季選項顯示這句
        mascot: { src: "img/s5/00_aixin.jpg", alt: "愛心萌可（魔法甜心）" },
        // 多曲早／晚依序輪播（見 logic.js songFor）；同一早／晚時段首頁與刷牙播同一首。萬聖節與聖誕期間仍優先覆寫。
        music: {
          tracks: [
            { src: "audio/s5_op.m4a", type: "audio/mp4", title: "魔法甜心主題曲", duration: 84.1 },
            { src: "audio/s5_ed.m4a", type: "audio/mp4", title: "魔法甜心片尾曲", duration: 76.4 },
            { src: "audio/s5_dessert_song.m4a", type: "audio/mp4", title: "甜點萌可之歌", duration: 112.2 },
            { src: "audio/s5_haiqiu.m4a", type: "audio/mp4", title: "海秋歌", duration: 87.1 }
          ]
        }
      }
    ],

    // 舊版（v2，10 張劇照）的劇照 id → 新版劇照 id（依 s1_stills_v2/manifest.json 的 reused_existing 對應）。
    // 讀取舊資料或匯入舊備份時自動轉換（logic.js migrateState）。
    legacyIds: {
      "s1-still-01": "s1-still-ep01a", // 01_ep01_litv.jpg      → ep01_a.jpg
      "s1-still-02": "s1-still-ep02a", // 02_ep02_tx.jpg        → ep02_a.jpg
      "s1-still-03": "s1-still-ep03a", // 03_ep03_litv.jpg      → ep03_a.jpg
      "s1-still-04": "s1-still-ep07a", // backup_02_ep07_tx.jpg → ep07_a.jpg
      "s1-still-05": "s1-still-ep07b", // 05_ep07_iq.jpg        → ep07_b.jpg
      "s1-still-06": "s1-still-ep13a", // 06_ep13_litv.jpg      → ep13_a.jpg
      "s1-still-07": "s1-still-ep14a", // 07_ep14_litv.jpg      → ep14_a.jpg
      "s1-still-08": "s1-still-ep16a", // 08_ep16_tx.jpg        → ep16_a.jpg
      "s1-still-09": "s1-still-ep20a", // 09_ep20_litv.jpg      → ep20_a.jpg
      "s1-still-10": "s1-still-ep23a"  // 10_ep23_tx.jpg        → ep23_a.jpg
    },

    items: [
    // ---- 24 萌可（圖片來自 img/s1/，名稱與介紹來自 manifest.json / blurbs.json）----
    // s1-m-01 愛心萌可：2026-09-27 採用 manifest.json 記錄的官方第一季 render（Heartsping S1 Render 2），只縮放/壓縮。
    { id: "s1-m-01", season: "s1", type: "momoke", category: "royal", name: "愛心萌可", img: "img/s1/01_aixin.jpg", blurb: "善良又重感情，說話句尾會加「啾」！", princess: "s1-p-01" },
    { id: "s1-m-02", season: "s1", type: "momoke", category: "royal", name: "正正萌可", img: "img/s1/02_zhengzheng.jpg", blurb: "聰明認真，最喜歡讀書學習。", princess: "s1-p-02" },
    { id: "s1-m-03", season: "s1", type: "momoke", category: "royal", name: "勇氣萌可", img: "img/s1/03_yongqi.jpg", blurb: "無所畏懼，最喜歡運動！", princess: "s1-p-03" },
    { id: "s1-m-04", season: "s1", type: "momoke", category: "royal", name: "盼盼萌可", img: "img/s1/04_panpan.jpg", blurb: "樂觀開朗，最喜歡澆花照顧花草。", princess: "s1-p-04" },
    { id: "s1-m-05", season: "s1", type: "momoke", category: "royal", name: "唱唱萌可", img: "img/s1/05_changchang.jpg", blurb: "開朗活潑，最愛唱歌跳舞！", princess: "s1-p-05" },
    { id: "s1-m-06", season: "s1", type: "momoke", category: "magic", name: "淘氣萌可", img: "img/s1/06_taoqi.jpg", blurb: "非常調皮，手拿著棒棒糖。" },
    { id: "s1-m-07", season: "s1", type: "momoke", category: "magic", name: "嬌嬌萌可", img: "img/s1/07_jiaojiao.jpg", blurb: "很會賣萌，揮舞著絲帶棒。" },
    { id: "s1-m-08", season: "s1", type: "momoke", category: "magic", name: "害羞萌可", img: "img/s1/08_haixiu.jpg", blurb: "很害羞，抱著胡蘿蔔抱枕。" },
    { id: "s1-m-09", season: "s1", type: "momoke", category: "magic", name: "賽賽萌可", img: "img/s1/09_saisai.jpg", blurb: "很想贏，手裡拿著旗子。" },
    { id: "s1-m-10", season: "s1", type: "momoke", category: "magic", name: "迷糊萌可", img: "img/s1/10_mihu.jpg", blurb: "很健忘，帶著橡皮擦。" },
    { id: "s1-m-11", season: "s1", type: "momoke", category: "magic", name: "幻幻萌可", img: "img/s1/11_huanhuan.jpg", blurb: "戴著魔術帽，揮舞魔術棒。" },
    { id: "s1-m-12", season: "s1", type: "momoke", category: "magic", name: "淚淚萌可", img: "img/s1/12_leilei.jpg", blurb: "容易傷心，撐著樹葉傘。" },
    { id: "s1-m-13", season: "s1", type: "momoke", category: "magic", name: "厭厭萌可", img: "img/s1/13_yanyan.jpg", blurb: "什麼都覺得厭煩，抱著枕頭。" },
    { id: "s1-m-14", season: "s1", type: "momoke", category: "magic", name: "仿仿萌可", img: "img/s1/14_fangfang.jpg", blurb: "最喜歡模仿別人，拿著望遠鏡。" },
    { id: "s1-m-15", season: "s1", type: "momoke", category: "magic", name: "美美萌可", img: "img/s1/15_meimei.jpg", blurb: "非常愛美，手拿口紅。" },
    { id: "s1-m-16", season: "s1", type: "momoke", category: "magic", name: "怕怕萌可", img: "img/s1/16_papa.jpg", blurb: "很膽小，拿著手電筒。" },
    { id: "s1-m-17", season: "s1", type: "momoke", category: "magic", name: "妒妒萌可", img: "img/s1/17_dudu.jpg", blurb: "愛嫉妒，帶著眼影盤和化妝刷。" },
    { id: "s1-m-18", season: "s1", type: "momoke", category: "magic", name: "乖乖萌可", img: "img/s1/18_guaiguai.jpg", blurb: "非常乖巧，手拿印章。" },
    { id: "s1-m-19", season: "s1", type: "momoke", category: "magic", name: "八卦萌可", img: "img/s1/19_bagua.jpg", blurb: "很愛嘮叨，拿著擴音器。" },
    { id: "s1-m-20", season: "s1", type: "momoke", category: "magic", name: "貪貪萌可", img: "img/s1/20_tantan.jpg", blurb: "很貪心，提著籃子。" },
    { id: "s1-m-21", season: "s1", type: "momoke", category: "magic", name: "怒怒萌可", img: "img/s1/21_nunu.jpg", blurb: "很容易生氣，拿著火焰扇子。" },
    { id: "s1-m-22", season: "s1", type: "momoke", category: "magic", name: "否否萌可", img: "img/s1/22_foufou.jpg", blurb: "什麼都拒絕，舉著禁止牌。" },
    { id: "s1-m-23", season: "s1", type: "momoke", category: "magic", name: "戀戀萌可", img: "img/s1/23_lianlian.jpg", blurb: "很有吸引力，拿著弓箭。" },
    { id: "s1-m-24", season: "s1", type: "momoke", category: "villain", name: "鬧鬧萌可", img: "img/s1/24_naonao.jpg", blurb: "搗蛋鬼，拿著閃電錘，句尾「咚咚」！" },

    // ---- 5 位公主（樂美的公主形態）：圖片來自 s1_princess/0X_*_gongzhu.png ----
    { id: "s1-p-01", season: "s1", type: "princess", name: "愛心公主", royal: "s1-m-01", img: "img/princess/01_aixin.jpg", blurb: "樂美和愛心萌可一起變身成愛心公主！" },
    { id: "s1-p-02", season: "s1", type: "princess", name: "正義公主", royal: "s1-m-02", img: "img/princess/02_zhengyi.jpg", blurb: "樂美和正正萌可一起變身成正義公主！" },
    { id: "s1-p-03", season: "s1", type: "princess", name: "勇氣公主", royal: "s1-m-03", img: "img/princess/03_yongqi.jpg", blurb: "樂美和勇氣萌可一起變身成勇氣公主！" },
    { id: "s1-p-04", season: "s1", type: "princess", name: "希望公主", royal: "s1-m-04", img: "img/princess/04_xiwang.jpg", blurb: "樂美和盼盼萌可一起變身成希望公主！" },
    { id: "s1-p-05", season: "s1", type: "princess", name: "音樂公主", royal: "s1-m-05", img: "img/princess/05_yinyue.jpg", blurb: "樂美和唱唱萌可一起變身成音樂公主！" },

    // ---- 52 張劇照（每集 a、b 兩張，按集數排列）：name / blurb / intro 原文取自 s1_stills_v2/blurbs.json（title / blurb / intro）----
    { id: "s1-still-ep01a", season: "s1", type: "still", ep: 1, name: "樂美與愛心萌可", img: "img/stills/ep01_a.jpg", blurb: "第1集〈亂七八糟的烘焙直播〉", intro: "變身後的愛心公主在粉紅色小店裡。" }, // s1_stills_v2/ep01_a.jpg（沿用 s1_stills/01_ep01_litv.jpg）
    { id: "s1-still-ep01b", season: "s1", type: "still", ep: 1, name: "樂美與愛心萌可", img: "img/stills/ep01_b.jpg", blurb: "第1集〈亂七八糟的烘焙直播〉", intro: "樂美想把萌可鏡盒拿出來看看。" }, // s1_stills_v2/ep01_b.jpg（沿用 s1_stills/backup_01_ep01_tx.jpg）
    { id: "s1-still-ep02a", season: "s1", type: "still", ep: 2, name: "愛心公主與愛心萌可", img: "img/stills/ep02_a.jpg", blurb: "第2集〈嬌嬌萌可太過分了〉", intro: "愛心公主說嬌嬌萌可就在附近。" }, // s1_stills_v2/ep02_a.jpg（沿用 s1_stills/02_ep02_tx.jpg）
    { id: "s1-still-ep02b", season: "s1", type: "still", ep: 2, name: "樂美與愛心萌可", img: "img/stills/ep02_b.jpg", blurb: "第2集〈嬌嬌萌可太過分了〉", intro: "樂美低頭沉思，愛心萌可陪在身旁。" }, // s1_stills_v2/ep02_b.jpg
    { id: "s1-still-ep03a", season: "s1", type: "still", ep: 3, name: "樂美與愛心萌可", img: "img/stills/ep03_a.jpg", blurb: "第3集〈不要害羞〉", intro: "戴著頭盔的樂美，肩上坐著愛心萌可。" }, // s1_stills_v2/ep03_a.jpg（沿用 s1_stills/03_ep03_litv.jpg）
    { id: "s1-still-ep03b", season: "s1", type: "still", ep: 3, name: "害羞萌可", img: "img/stills/ep03_b.jpg", blurb: "第3集〈不要害羞〉", intro: "害羞萌可抱著紅蘿蔔抱枕，暈頭轉向。" }, // s1_stills_v2/ep03_b.jpg
    { id: "s1-still-ep04a", season: "s1", type: "still", ep: 4, name: "樂美與愛心萌可", img: "img/stills/ep04_a.jpg", blurb: "第4集〈生活小標兵 正正萌可〉", intro: "樂美帶著愛心萌可走在街上。" }, // s1_stills_v2/ep04_a.jpg
    { id: "s1-still-ep04b", season: "s1", type: "still", ep: 4, name: "正正萌可", img: "img/stills/ep04_b.jpg", blurb: "第4集〈生活小標兵 正正萌可〉", intro: "正正萌可站在一雙手的手心上。" }, // s1_stills_v2/ep04_b.jpg
    { id: "s1-still-ep05a", season: "s1", type: "still", ep: 5, name: "正義公主", img: "img/stills/ep05_a.jpg", blurb: "第5集〈誰是最棒的〉", intro: "正義公主站在街角，地上有小萌可。" }, // s1_stills_v2/ep05_a.jpg
    { id: "s1-still-ep05b", season: "s1", type: "still", ep: 5, name: "粉紅頭髮的哥哥", img: "img/stills/ep05_b.jpg", blurb: "第5集〈誰是最棒的〉", intro: "粉紅頭髮的哥哥開心地笑著。" }, // s1_stills_v2/ep05_b.jpg
    { id: "s1-still-ep06a", season: "s1", type: "still", ep: 6, name: "勇氣萌可", img: "img/stills/ep06_a.jpg", blurb: "第6集〈勇敢一點 詩雅〉", intro: "勇氣萌可站在牆頭上張望。" }, // s1_stills_v2/ep06_a.jpg
    { id: "s1-still-ep06b", season: "s1", type: "still", ep: 6, name: "棕髮女孩", img: "img/stills/ep06_b.jpg", blurb: "第6集〈勇敢一點 詩雅〉", intro: "棕色長髮的女孩看起來有點難過。" }, // s1_stills_v2/ep06_b.jpg
    { id: "s1-still-ep07a", season: "s1", type: "still", ep: 7, name: "正義公主與正正萌可", img: "img/stills/ep07_a.jpg", blurb: "第7集〈忘記也沒什麼大不了〉", intro: "正義公主手握魔法棒。" }, // s1_stills_v2/ep07_a.jpg（沿用 s1_stills/backup_02_ep07_tx.jpg）
    { id: "s1-still-ep07b", season: "s1", type: "still", ep: 7, name: "樂美與愛心萌可、正正萌可", img: "img/stills/ep07_b.jpg", blurb: "第7集〈忘記也沒什麼大不了〉", intro: "樂美在學校儲物櫃前皺著眉頭。" }, // s1_stills_v2/ep07_b.jpg（沿用 s1_stills/05_ep07_iq.jpg）
    { id: "s1-still-ep08a", season: "s1", type: "still", ep: 8, name: "愛心公主", img: "img/stills/ep08_a.jpg", blurb: "第8集〈奇怪的幻覺〉", intro: "愛心公主和戴黃帽的孩子站在一起。" }, // s1_stills_v2/ep08_a.jpg
    { id: "s1-still-ep08b", season: "s1", type: "still", ep: 8, name: "戴黃帽的孩子", img: "img/stills/ep08_b.jpg", blurb: "第8集〈奇怪的幻覺〉", intro: "戴黃帽的孩子在教室裡開心大笑。" }, // s1_stills_v2/ep08_b.jpg
    { id: "s1-still-ep09a", season: "s1", type: "still", ep: 9, name: "盼盼萌可", img: "img/stills/ep09_a.jpg", blurb: "第9集〈希望的力量〉", intro: "盼盼萌可在樹林小路上奔跑。" }, // s1_stills_v2/ep09_a.jpg
    { id: "s1-still-ep09b", season: "s1", type: "still", ep: 9, name: "愛心公主與愛心萌可", img: "img/stills/ep09_b.jpg", blurb: "第9集〈希望的力量〉", intro: "愛心公主身旁跟著愛心萌可。" }, // s1_stills_v2/ep09_b.jpg
    { id: "s1-still-ep10a", season: "s1", type: "still", ep: 10, name: "樂美", img: "img/stills/ep10_a.jpg", blurb: "第10集〈眼淚糖果是什麼味道〉", intro: "樂美在公園裡開心地張開雙臂。" }, // s1_stills_v2/ep10_a.jpg
    { id: "s1-still-ep10b", season: "s1", type: "still", ep: 10, name: "希望公主", img: "img/stills/ep10_b.jpg", blurb: "第10集〈眼淚糖果是什麼味道〉", intro: "希望公主舉起鏡盒，閃閃發光。" }, // s1_stills_v2/ep10_b.jpg
    { id: "s1-still-ep11a", season: "s1", type: "still", ep: 11, name: "愛心萌可、正正萌可、盼盼萌可", img: "img/stills/ep11_a.jpg", blurb: "第11集〈追蹤厭厭萌可〉", intro: "三隻萌可和草莓杯子蛋糕排排坐。" }, // s1_stills_v2/ep11_a.jpg
    { id: "s1-still-ep11b", season: "s1", type: "still", ep: 11, name: "樂美", img: "img/stills/ep11_b.jpg", blurb: "第11集〈追蹤厭厭萌可〉", intro: "樂美睜大眼睛，好像發現了什麼。" }, // s1_stills_v2/ep11_b.jpg
    { id: "s1-still-ep12a", season: "s1", type: "still", ep: 12, name: "樂美與愛心萌可", img: "img/stills/ep12_a.jpg", blurb: "第12集〈放聲歌唱吧〉", intro: "樂美和肩上的愛心萌可望向前方。" }, // s1_stills_v2/ep12_a.jpg
    { id: "s1-still-ep12b", season: "s1", type: "still", ep: 12, name: "書桌前的女孩", img: "img/stills/ep12_b.jpg", blurb: "第12集〈放聲歌唱吧〉", intro: "女孩坐在書桌前，架上有隻小萌可。" }, // s1_stills_v2/ep12_b.jpg
    { id: "s1-still-ep13a", season: "s1", type: "still", ep: 13, name: "音樂公主與唱唱萌可", img: "img/stills/ep13_a.jpg", blurb: "第13集〈無法停止的舞蹈〉", intro: "音樂公主在公園裡露出驚訝表情。" }, // s1_stills_v2/ep13_a.jpg（沿用 s1_stills/06_ep13_litv.jpg）
    { id: "s1-still-ep13b", season: "s1", type: "still", ep: 13, name: "樂美", img: "img/stills/ep13_b.jpg", blurb: "第13集〈無法停止的舞蹈〉", intro: "樂美站在粉紅色的房間裡。" }, // s1_stills_v2/ep13_b.jpg
    { id: "s1-still-ep14a", season: "s1", type: "still", ep: 14, name: "愛心公主與美美萌可", img: "img/stills/ep14_a.jpg", blurb: "第14集〈千萬別照鏡子〉", intro: "愛心公主和桌上的美美萌可。" }, // s1_stills_v2/ep14_a.jpg（沿用 s1_stills/07_ep14_litv.jpg）
    { id: "s1-still-ep14b", season: "s1", type: "still", ep: 14, name: "樂美和棕髮女孩", img: "img/stills/ep14_b.jpg", blurb: "第14集〈千萬別照鏡子〉", intro: "樂美和棕色長髮的女孩站在一起。" }, // s1_stills_v2/ep14_b.jpg
    { id: "s1-still-ep15a", season: "s1", type: "still", ep: 15, name: "愛心萌可", img: "img/stills/ep15_a.jpg", blurb: "第15集〈回來吧 愛心萌可〉", intro: "愛心萌可開心地指著杯子蛋糕。" }, // s1_stills_v2/ep15_a.jpg
    { id: "s1-still-ep15b", season: "s1", type: "still", ep: 15, name: "樂美", img: "img/stills/ep15_b.jpg", blurb: "第15集〈回來吧 愛心萌可〉", intro: "樂美在掛著彩旗的房間裡。" }, // s1_stills_v2/ep15_b.jpg
    { id: "s1-still-ep16a", season: "s1", type: "still", ep: 16, name: "樂美與勇氣萌可、盼盼萌可", img: "img/stills/ep16_a.jpg", blurb: "第16集〈怕怕萌可的拍照遊戲〉", intro: "樂美雙手叉腰站在樹叢前。" }, // s1_stills_v2/ep16_a.jpg（沿用 s1_stills/08_ep16_tx.jpg）
    { id: "s1-still-ep16b", season: "s1", type: "still", ep: 16, name: "愛心萌可、正正萌可、勇氣萌可", img: "img/stills/ep16_b.jpg", blurb: "第16集〈怕怕萌可的拍照遊戲〉", intro: "三隻皇室萌可一起站在陽光下。" }, // s1_stills_v2/ep16_b.jpg
    { id: "s1-still-ep17a", season: "s1", type: "still", ep: 17, name: "樂美", img: "img/stills/ep17_a.jpg", blurb: "第17集〈只能愛我一個〉", intro: "樂美在粉紅色的店裡手按胸口。" }, // s1_stills_v2/ep17_a.jpg
    { id: "s1-still-ep17b", season: "s1", type: "still", ep: 17, name: "妒妒萌可與愛心萌可", img: "img/stills/ep17_b.jpg", blurb: "第17集〈只能愛我一個〉", intro: "妒妒萌可和愛心萌可圍著杯子蛋糕。" }, // s1_stills_v2/ep17_b.jpg
    { id: "s1-still-ep18a", season: "s1", type: "still", ep: 18, name: "愛心萌可與正正萌可", img: "img/stills/ep18_a.jpg", blurb: "第18集〈一波三折的生日派對〉", intro: "愛心萌可張大嘴巴，非常驚訝。" }, // s1_stills_v2/ep18_a.jpg
    { id: "s1-still-ep18b", season: "s1", type: "still", ep: 18, name: "戴黃帽的孩子與勇氣萌可", img: "img/stills/ep18_b.jpg", blurb: "第18集〈一波三折的生日派對〉", intro: "勇氣萌可坐在戴黃帽孩子的肩上。" }, // s1_stills_v2/ep18_b.jpg
    { id: "s1-still-ep19a", season: "s1", type: "still", ep: 19, name: "樂美與愛心萌可", img: "img/stills/ep19_a.jpg", blurb: "第19集〈幸運印章〉", intro: "樂美和愛心萌可靠在一起。" }, // s1_stills_v2/ep19_a.jpg
    { id: "s1-still-ep19b", season: "s1", type: "still", ep: 19, name: "乖乖萌可", img: "img/stills/ep19_b.jpg", blurb: "第19集〈幸運印章〉", intro: "乖乖萌可抱著粉紅色的大印章。" }, // s1_stills_v2/ep19_b.jpg
    { id: "s1-still-ep20a", season: "s1", type: "still", ep: 20, name: "希望公主與盼盼萌可、愛心萌可", img: "img/stills/ep20_a.jpg", blurb: "第20集〈說出你的秘密吧〉", intro: "希望公主帶著盼盼萌可和愛心萌可。" }, // s1_stills_v2/ep20_a.jpg（沿用 s1_stills/09_ep20_litv.jpg）
    { id: "s1-still-ep20b", season: "s1", type: "still", ep: 20, name: "愛心萌可與正正萌可", img: "img/stills/ep20_b.jpg", blurb: "第20集〈說出你的秘密吧〉", intro: "愛心萌可和正正萌可並肩站著。" }, // s1_stills_v2/ep20_b.jpg
    { id: "s1-still-ep21a", season: "s1", type: "still", ep: 21, name: "愛心萌可", img: "img/stills/ep21_a.jpg", blurb: "第21集〈泡泡糖的災難〉", intro: "愛心萌可睜著閃亮的大眼睛。" }, // s1_stills_v2/ep21_a.jpg
    { id: "s1-still-ep21b", season: "s1", type: "still", ep: 21, name: "勇氣萌可", img: "img/stills/ep21_b.jpg", blurb: "第21集〈泡泡糖的災難〉", intro: "勇氣萌可在藍天白雲下。" }, // s1_stills_v2/ep21_b.jpg
    { id: "s1-still-ep22a", season: "s1", type: "still", ep: 22, name: "樂美", img: "img/stills/ep22_a.jpg", blurb: "第22集〈貪心大王 貪貪萌可〉", intro: "樂美和戴草帽的女士在店裡。" }, // s1_stills_v2/ep22_a.jpg
    { id: "s1-still-ep22b", season: "s1", type: "still", ep: 22, name: "貪貪萌可", img: "img/stills/ep22_b.jpg", blurb: "第22集〈貪心大王 貪貪萌可〉", intro: "貪貪萌可站在大塊餅乾旁邊。" }, // s1_stills_v2/ep22_b.jpg
    { id: "s1-still-ep23a", season: "s1", type: "still", ep: 23, name: "希望公主與愛心萌可、盼盼萌可", img: "img/stills/ep23_a.jpg", blurb: "第23集〈不要生氣了〉", intro: "希望公主瞪大眼睛，身旁有兩隻萌可。" }, // s1_stills_v2/ep23_a.jpg（沿用 s1_stills/10_ep23_tx.jpg）
    { id: "s1-still-ep23b", season: "s1", type: "still", ep: 23, name: "盼盼萌可", img: "img/stills/ep23_b.jpg", blurb: "第23集〈不要生氣了〉", intro: "盼盼萌可在街上轉頭張望。" }, // s1_stills_v2/ep23_b.jpg
    { id: "s1-still-ep24a", season: "s1", type: "still", ep: 24, name: "皇室萌可們", img: "img/stills/ep24_a.jpg", blurb: "第24集〈正正萌可變多了〉", intro: "地板上出現了好幾隻正正萌可。" }, // s1_stills_v2/ep24_a.jpg
    { id: "s1-still-ep24b", season: "s1", type: "still", ep: 24, name: "樂美", img: "img/stills/ep24_b.jpg", blurb: "第24集〈正正萌可變多了〉", intro: "樂美嚇了一跳，睜大了眼睛。" }, // s1_stills_v2/ep24_b.jpg
    { id: "s1-still-ep25a", season: "s1", type: "still", ep: 25, name: "樂美", img: "img/stills/ep25_a.jpg", blurb: "第25集〈拒絕一切的否否萌可〉", intro: "樂美轉頭看著身旁的人。" }, // s1_stills_v2/ep25_a.jpg
    { id: "s1-still-ep25b", season: "s1", type: "still", ep: 25, name: "希望公主", img: "img/stills/ep25_b.jpg", blurb: "第25集〈拒絕一切的否否萌可〉", intro: "希望公主豎起手指說話。" }, // s1_stills_v2/ep25_b.jpg
    { id: "s1-still-ep26a", season: "s1", type: "still", ep: 26, name: "萌可們", img: "img/stills/ep26_a.jpg", blurb: "第26集〈戀戀萌可的箭〉", intro: "萌可們圍在床邊看著勇氣萌可。" }, // s1_stills_v2/ep26_a.jpg
    { id: "s1-still-ep26b", season: "s1", type: "still", ep: 26, name: "樂美", img: "img/stills/ep26_b.jpg", blurb: "第26集〈戀戀萌可的箭〉", intro: "樂美在粉紅色房間裡露出笑容。" }, // s1_stills_v2/ep26_b.jpg

    // ---- 第二季：20 萌可（圖片來自 img/s2/，名稱與次序來自 /workspace/momoke/images/s2/manifest.json；簡介為書面語 blurb）----
    { id: "s2-m-01", season: "s2", type: "momoke", category: "royal", name: "幸福萌可", img: "img/s2/01_xingfu_v2.jpg", blurb: "樂觀又天然呆，拿著泡泡槍，句尾「幸福」！", princess: "s2-p-01" },
    { id: "s2-m-02", season: "s2", type: "momoke", category: "magic", name: "冷冷萌可", img: "img/s2/02_lengleng_v2.jpg", blurb: "很冷靜，手拿冰棍，能讓周圍變冷。" },
    { id: "s2-m-03", season: "s2", type: "momoke", category: "magic", name: "畫畫萌可", img: "img/s2/03_huahua_paint_v2.jpg", blurb: "最愛畫畫，手拿畫筆。" },
    { id: "s2-m-04", season: "s2", type: "momoke", category: "magic", name: "重重萌可", img: "img/s2/04_zhongzhong_v2.jpg", blurb: "最愛健身，提著啞鈴。" },
    { id: "s2-m-05", season: "s2", type: "momoke", category: "magic", name: "倒倒萌可", img: "img/s2/05_daodao_v2.jpg", blurb: "喜歡倒立看世界，拿著磁鐵。" },
    { id: "s2-m-06", season: "s2", type: "momoke", category: "magic", name: "速速萌可", img: "img/s2/06_susu_v2.jpg", blurb: "跑得很快，騎著滑板車。" },
    { id: "s2-m-07", season: "s2", type: "momoke", category: "magic", name: "寶寶萌可", img: "img/s2/07_baobao_v2.jpg", blurb: "很有童心，拿著手搖鈴。" },
    { id: "s2-m-08", season: "s2", type: "momoke", category: "magic", name: "睡睡萌可", img: "img/s2/08_shuishui_v2.jpg", blurb: "總想打瞌睡，拿著吸塵器。" },
    { id: "s2-m-09", season: "s2", type: "momoke", category: "magic", name: "黏黏萌可", img: "img/s2/09_nianian_v2.jpg", blurb: "很黏人，拿著固體膠棒。" },
    { id: "s2-m-10", season: "s2", type: "momoke", category: "magic", name: "好奇萌可", img: "img/s2/10_haoqi_v2.jpg", blurb: "什麼都好奇，拿著放大鏡。" },
    { id: "s2-m-11", season: "s2", type: "momoke", category: "magic", name: "玩具萌可", img: "img/s2/11_wanju_v2.jpg", blurb: "最愛玩具，玩著悠悠球。" },
    { id: "s2-m-12", season: "s2", type: "momoke", category: "magic", name: "變身萌可", img: "img/s2/12_bianshen_v2.jpg", blurb: "會變裝，戴著舞會面具，句尾「變變變」。" },
    { id: "s2-m-13", season: "s2", type: "momoke", category: "magic", name: "花花萌可", img: "img/s2/13_huahua_flower_v2.jpg", blurb: "喜歡花朵，拿著玫瑰花。" },
    { id: "s2-m-14", season: "s2", type: "momoke", category: "magic", name: "玩玩萌可／樂樂萌可", img: "img/s2/14_wanwan_lele.jpg", blurb: "大的玩玩拿遊戲機，小的樂樂抱奶瓶。" },
    { id: "s2-m-15", season: "s2", type: "momoke", category: "magic", name: "嘆氣萌可", img: "img/s2/15_tanqi_v2.jpg", blurb: "容易嘆氣，拿著喇叭。" },
    { id: "s2-m-16", season: "s2", type: "momoke", category: "magic", name: "聰明萌可", img: "img/s2/16_congming_v2.jpg", blurb: "很愛上學，拿著鉛筆和書本。" },
    { id: "s2-m-17", season: "s2", type: "momoke", category: "magic", name: "冰冰萌可", img: "img/s2/17_bingbing_v2.jpg", blurb: "很冰冷，拿著冰淇淋。" },
    { id: "s2-m-18", season: "s2", type: "momoke", category: "magic", name: "電電萌可", img: "img/s2/18_diandian_v2.jpg", blurb: "很興奮，拿著閃電權杖。" },
    { id: "s2-m-19", season: "s2", type: "momoke", category: "magic", name: "孤獨萌可", img: "img/s2/19_gudu_v2.jpg", blurb: "喜歡獨處，拿著釣魚竿。" },
    { id: "s2-m-20", season: "s2", type: "momoke", category: "villain", name: "妖妖萌可", img: "img/s2/20_yaoyao_v2.jpg", blurb: "第二季最終反派，拿著惡魔三叉戟，句尾「昂昂」！" },

    // ---- 第二季：2 公主（圖片來自 img/s2_princess/；陽光對應幸福萌可；神聖為六隻皇室合體形態，無單一 royal）----
    { id: "s2-p-01", season: "s2", type: "princess", name: "陽光公主", royal: "s2-m-01", img: "img/s2_princess/01_yangguang.jpg", blurb: "樂美和幸福萌可一起變身成陽光公主！" },
    { id: "s2-p-02", season: "s2", type: "princess", name: "神聖公主", img: "img/s2_princess/02_shensheng.jpg", blurb: "樂美和六隻皇室萌可一起變身成神聖公主！" },

    // ---- 第二季：52 張劇照（每集 a、b 兩張）：name / blurb / intro 取自 s2_stills/blurbs.json。畫冊格子只顯示「第 N 集」；檢視／獲得／輪播分兩行顯示集數與 blurb 裡的官方集名，不顯示 name / intro ----
    { id: "s2-still-ep01a", season: "s2", type: "still", ep: 1, name: "粉紅髮女孩與萌可", img: "img/s2_stills/ep01_a.jpg", blurb: "第1集〈最喜歡搗亂了〉", intro: "粉紅髮的女孩肩上站著一隻粉紅色的小萌可，身處柔和的粉紅色房間裡。" },
    { id: "s2-still-ep01b", season: "s2", type: "still", ep: 1, name: "手持玩具錘的萌可", img: "img/s2_stills/ep01_b.jpg", blurb: "第1集〈最喜歡搗亂了〉", intro: "一隻戴黃色尖角帽的小萌可，手裡拿著一把淺藍色的玩具錘。" },
    { id: "s2-still-ep02a", season: "s2", type: "still", ep: 2, name: "神情嚴肅的女孩", img: "img/s2_stills/ep02_a.jpg", blurb: "第2集〈好冷好冷 冷冷萌可〉", intro: "粉紅髮的女孩神情嚴肅，肩上和頭上各有一隻小萌可，旁邊的白色檯面上還有幾隻萌可。" },
    { id: "s2-still-ep02b", season: "s2", type: "still", ep: 2, name: "水廊上的滑行", img: "img/s2_stills/ep02_b.jpg", blurb: "第2集〈好冷好冷 冷冷萌可〉", intro: "變身後的綠色長髮女孩在積水的走廊上滑行，周圍有幾隻小萌可。" },
    { id: "s2-still-ep03a", season: "s2", type: "still", ep: 3, name: "擠在一起的五隻萌可", img: "img/s2_stills/ep03_a.jpg", blurb: "第3集〈生動的畫〉", intro: "五隻不同顏色的萌可擠在粉紅色格子地板上。" },
    { id: "s2-still-ep03b", season: "s2", type: "still", ep: 3, name: "伸手開門", img: "img/s2_stills/ep03_b.jpg", blurb: "第3集〈生動的畫〉", intro: "粉紅髮的女孩肩上站著一隻萌可，正伸手去握粉紅色門上的銀色門把。" },
    { id: "s2-still-ep04a", season: "s2", type: "still", ep: 4, name: "粉紅色小店裡的相遇", img: "img/s2_stills/ep04_a.jpg", blurb: "第4集〈想當童話中的公主〉", intro: "粉紅色的小店裡，有青綠髮的孩子、神情吃驚的粉紅髮女孩，以及穿紫色連衣裙的棕髮女孩。" },
    { id: "s2-still-ep04b", season: "s2", type: "still", ep: 4, name: "仰望的小女孩", img: "img/s2_stills/ep04_b.jpg", blurb: "第4集〈想當童話中的公主〉", intro: "戴著小金冠的棕髮小女孩，抬頭望向身穿白色廚師服的青年。" },
    { id: "s2-still-ep05a", season: "s2", type: "still", ep: 5, name: "舉啞鈴的小萌可", img: "img/s2_stills/ep05_a.jpg", blurb: "第5集〈好重啊 重重萌可〉", intro: "一隻梳著深粉紅色雙馬尾的小萌可，在樹枝上舉起灰色啞鈴。" },
    { id: "s2-still-ep05b", season: "s2", type: "still", ep: 5, name: "高處俯瞰", img: "img/s2_stills/ep05_b.jpg", blurb: "第5集〈好重啊 重重萌可〉", intro: "俯拍橙黃色的平面，遠處有一隻戴黃色帽子的小萌可，近處有一隻手握著白色的心形翅膀魔杖。" },
    { id: "s2-still-ep06a", season: "s2", type: "still", ep: 6, name: "三個女孩的笑聲", img: "img/s2_stills/ep06_a.jpg", blurb: "第6集〈什麼都要倒着來 倒倒萌可〉", intro: "三個女孩在樓梯旁的室內開懷大笑。" },
    { id: "s2-still-ep06b", season: "s2", type: "still", ep: 6, name: "倒立比賽", img: "img/s2_stills/ep06_b.jpg", blurb: "第6集〈什麼都要倒着來 倒倒萌可〉", intro: "三個女孩在白色與青綠色條紋牆壁的明亮房間裡倒立。" },
    { id: "s2-still-ep07a", season: "s2", type: "still", ep: 7, name: "閃耀的舞台", img: "img/s2_stills/ep07_a.jpg", blurb: "第7集〈五個樂美〉", intro: "三位變身後的女孩站在閃爍著粉紫色光芒的舞台上，綠色長髮的站在最前面。" },
    { id: "s2-still-ep07b", season: "s2", type: "still", ep: 7, name: "擔心的萌可們", img: "img/s2_stills/ep07_b.jpg", blurb: "第7集〈五個樂美〉", intro: "五隻萌可站在粉紅與白色相間的格子地板上抬頭張望，神情擔憂，身後有一輛紅色玩具車。" },
    { id: "s2-still-ep08a", season: "s2", type: "still", ep: 8, name: "櫃檯前的藍髮女孩", img: "img/s2_stills/ep08_a.jpg", blurb: "第8集〈速速萌可喜歡速度〉", intro: "藍色頭髮、身穿藍白色連衣裙的女孩在粉紅色櫃檯前低頭看著，旁邊有一隻背向鏡頭的黃色萌可。" },
    { id: "s2-still-ep08b", season: "s2", type: "still", ep: 8, name: "乘坐玩具車的萌可", img: "img/s2_stills/ep08_b.jpg", blurb: "第8集〈速速萌可喜歡速度〉", intro: "紫色與綠色的萌可坐在一輛淺藍色的玩具車裡。" },
    { id: "s2-still-ep09a", season: "s2", type: "still", ep: 9, name: "哭泣的女孩", img: "img/s2_stills/ep09_a.jpg", blurb: "第9集〈好喜歡寶寶 寶寶萌可〉", intro: "戴粉紅色髮帶的棕髮女孩坐在地毯上哭泣，四隻萌可擔心地圍在她身邊。" },
    { id: "s2-still-ep09b", season: "s2", type: "still", ep: 9, name: "街道俯瞰", img: "img/s2_stills/ep09_b.jpg", blurb: "第9集〈好喜歡寶寶 寶寶萌可〉", intro: "俯瞰一條街道，路旁有一棟粉紅色的大型娃娃屋式建築，街上有一輛藍色巴士。" },
    { id: "s2-still-ep10a", season: "s2", type: "still", ep: 10, name: "外星飛碟前的來客", img: "img/s2_stills/ep10_a.jpg", blurb: "第10集〈愛心玫瑰烘培店驚現外星人〉", intro: "草地上的金屬飛碟前，站著兩個頭上長觸角的綠色角色。" },
    { id: "s2-still-ep10b", season: "s2", type: "still", ep: 10, name: "擔憂的三隻萌可", img: "img/s2_stills/ep10_b.jpg", blurb: "第10集〈愛心玫瑰烘培店驚現外星人〉", intro: "三隻萌可在粉紅色的小店裡面露憂色。" },
    { id: "s2-still-ep11a", season: "s2", type: "still", ep: 11, name: "倒在地毯上的女孩", img: "img/s2_stills/ep11_a.jpg", blurb: "第11集〈沉睡的愛心玫瑰公主〉", intro: "橙色頭髮、身穿橙白色服裝的女孩趴倒在灰色地毯上，四隻萌可也散落在她身旁。" },
    { id: "s2-still-ep11b", season: "s2", type: "still", ep: 11, name: "開心的小萌可", img: "img/s2_stills/ep11_b.jpg", blurb: "第11集〈沉睡的愛心玫瑰公主〉", intro: "一隻戴紅色帽子、頸上繫著金色鈴鐺的小萌可閉著眼睛，笑得很開心，背後是木板牆。" },
    { id: "s2-still-ep12a", season: "s2", type: "still", ep: 12, name: "神情認真的女孩", img: "img/s2_stills/ep12_a.jpg", blurb: "第12集〈樂美與雷娜黏在一起了〉", intro: "盤著高髮髻的粉紅髮女孩神情認真，肩上站著一隻粉紅色的萌可。" },
    { id: "s2-still-ep12b", season: "s2", type: "still", ep: 12, name: "排隊前進", img: "img/s2_stills/ep12_b.jpg", blurb: "第12集〈樂美與雷娜黏在一起了〉", intro: "幾隻萌可排成一列走在灰色石板路上，後面還跟著一隻粉紅色的萌可。" },
    { id: "s2-still-ep13a", season: "s2", type: "still", ep: 13, name: "騎著兔子的萌可", img: "img/s2_stills/ep13_a.jpg", blurb: "第13集〈兔子怪物出現了〉", intro: "兩隻小萌可騎在一隻閃著光點的灰色大兔子身上，走在城鎮的街道上。" },
    { id: "s2-still-ep13b", season: "s2", type: "still", ep: 13, name: "低頭看著萌可", img: "img/s2_stills/ep13_b.jpg", blurb: "第13集〈兔子怪物出現了〉", intro: "粉紅馬尾的女孩穿著粉紅色裙子站在粉紅與白色相間的格子地板上，低頭看著腳邊排成一列的小萌可。" },
    { id: "s2-still-ep14a", season: "s2", type: "still", ep: 14, name: "拿著巧克力餅乾的萌可", img: "img/s2_stills/ep14_a.jpg", blurb: "第14集〈萌可慶典〉", intro: "一隻藍色頭髮、有一雙青藍色大眼睛的萌可捧著一塊圓形巧克力餅乾，身後有幾顆氣球。" },
    { id: "s2-still-ep14b", season: "s2", type: "still", ep: 14, name: "蛋糕前的聚會", img: "img/s2_stills/ep14_b.jpg", blurb: "第14集〈萌可慶典〉", intro: "粉紅髮的女孩坐在地板上，周圍是幾隻小萌可，身後有一個多層巧克力蛋糕。" },
    { id: "s2-still-ep15a", season: "s2", type: "still", ep: 15, name: "廚房裡的餅乾", img: "img/s2_stills/ep15_a.jpg", blurb: "第15集〈變成玩具了〉", intro: "粉紅髮的女孩在粉紅色的廚房裡看著一盤深色的圓形餅乾，檯面上有紫色、綠色和淺藍色的萌可。" },
    { id: "s2-still-ep15b", season: "s2", type: "still", ep: 15, name: "騎滑板車的萌可", img: "img/s2_stills/ep15_b.jpg", blurb: "第15集〈變成玩具了〉", intro: "一隻戴黃藍色星星帽的青綠色萌可騎著黃色滑板車，從一輛藍色貨車和一輛紅色貨車之間穿過。" },
    { id: "s2-still-ep16a", season: "s2", type: "still", ep: 16, name: "舉起手的女孩", img: "img/s2_stills/ep16_a.jpg", blurb: "第16集〈來到愛心玫瑰的可疑客人〉", intro: "粉紅髮的女孩站在粉紅色的房間裡舉起一隻手，背後是拱形門和樓梯。" },
    { id: "s2-still-ep16b", season: "s2", type: "still", ep: 16, name: "兩位一模一樣的女孩", img: "img/s2_stills/ep16_b.jpg", blurb: "第16集〈來到愛心玫瑰的可疑客人〉", intro: "兩位長著藍色長髮、穿藍白色服裝的女孩叉著腰站在陽光明媚的公園裡，模樣一模一樣。" },
    { id: "s2-still-ep17a", season: "s2", type: "still", ep: 17, name: "花園裡的花頭萌可", img: "img/s2_stills/ep17_a.jpg", blurb: "第17集〈變花大騷亂〉", intro: "頭上長著花朵的黃色、青綠色、紫色和紅色萌可在花園裡站成一排。" },
    { id: "s2-still-ep17b", season: "s2", type: "still", ep: 17, name: "三隻花頭萌可", img: "img/s2_stills/ep17_b.jpg", blurb: "第17集〈變花大騷亂〉", intro: "紫色、青綠色和黃色的三隻花頭萌可在粉紫漸層的背景前近景特寫。" },
    { id: "s2-still-ep18a", season: "s2", type: "still", ep: 18, name: "床上的笑容", img: "img/s2_stills/ep18_a.jpg", blurb: "第18集〈愛闖禍的樂樂萌可〉", intro: "粉紅髮的女孩坐在粉紅色的床上，微笑著望向紫色、淺藍色、粉紅色和橙色的四隻萌可。" },
    { id: "s2-still-ep18b", season: "s2", type: "still", ep: 18, name: "生病的萌可", img: "img/s2_stills/ep18_b.jpg", blurb: "第18集〈愛闖禍的樂樂萌可〉", intro: "五隻萌可坐在粉紅色的絎縫床上，看著另一隻額頭貼著退熱貼、躺在藍色被子下的萌可。" },
    { id: "s2-still-ep19a", season: "s2", type: "still", ep: 19, name: "臥室裡的發光萌可", img: "img/s2_stills/ep19_a.jpg", blurb: "第19集〈鬧鬧萌可的真身〉", intro: "粉紅髮的女孩在臥室裡俯身看著梳妝檯上的萌可，其中一隻綠色萌可的額頭發出黃色的光，旁邊是圓鏡和粉紅色窗簾。" },
    { id: "s2-still-ep19b", season: "s2", type: "still", ep: 19, name: "偵探萌可", img: "img/s2_stills/ep19_b.jpg", blurb: "第19集〈鬧鬧萌可的真身〉", intro: "一隻戴棕色偵探帽和眼鏡的淺藍色萌可拿著放大鏡，旁邊是一隻頭髮像三葉草的綠色萌可。" },
    { id: "s2-still-ep20a", season: "s2", type: "still", ep: 20, name: "檯面上的六隻萌可", img: "img/s2_stills/ep20_a.jpg", blurb: "第20集〈陽光公主〉", intro: "粉紅髮的女孩俯身看著白色檯面上的六隻萌可，旁邊有一間小玩具屋。" },
    { id: "s2-still-ep20b", season: "s2", type: "still", ep: 20, name: "長椅上的萌可", img: "img/s2_stills/ep20_b.jpg", blurb: "第20集〈陽光公主〉", intro: "一隻青綠色波浪髮的萌可閉著眼睛坐在木製公園長椅上，神情哀傷。" },
    { id: "s2-still-ep21a", season: "s2", type: "still", ep: 21, name: "排成一列的六隻萌可", img: "img/s2_stills/ep21_a.jpg", blurb: "第21集〈學習的時候要安靜 讀讀〉", intro: "橙色、淺藍色（戴眼鏡）、紅白色、粉紅色、綠色和紫色的六隻萌可在淺綠色牆壁前排成一列。" },
    { id: "s2-still-ep21b", season: "s2", type: "still", ep: 21, name: "書架前的藍髮女孩", img: "img/s2_stills/ep21_b.jpg", blurb: "第21集〈學習的時候要安靜 讀讀〉", intro: "藍色長髮、戴小皇冠、身穿藍白色服裝的女孩蹲在粉紅色地磚上，面前是高高的書架。" },
    { id: "s2-still-ep22a", season: "s2", type: "still", ep: 22, name: "焦急的萌可", img: "img/s2_stills/ep22_a.jpg", blurb: "第22集〈全部凍上 冰冰萌可〉", intro: "近距離特寫一隻頭髮像青綠色寶石的萌可，神情焦急，周圍有藍色的動態線條。" },
    { id: "s2-still-ep22b", season: "s2", type: "still", ep: 22, name: "草地上的小屋", img: "img/s2_stills/ep22_b.jpg", blurb: "第22集〈全部凍上 冰冰萌可〉", intro: "草地上有一間綠色屋頂的小房子，一隻淺色的萌可背向鏡頭，遠處有一隻藍色的萌可回頭張望。" },
    { id: "s2-still-ep23a", season: "s2", type: "still", ep: 23, name: "溫柔低頭的女孩", img: "img/s2_stills/ep23_a.jpg", blurb: "第23集〈電電萌可喜歡刺激〉", intro: "紅髮、穿白粉色服裝的女孩溫柔地低頭，肩上站著一隻帶有心形圖案的粉紅色萌可，背景是素色的粉紅色。" },
    { id: "s2-still-ep23b", season: "s2", type: "still", ep: 23, name: "閉眼舉手的萌可", img: "img/s2_stills/ep23_b.jpg", blurb: "第23集〈電電萌可喜歡刺激〉", intro: "綠色（三葉草髮型）、黃色（星形髮髻）和戴眼鏡、頭戴白色毛絨帽的藍色三隻萌可閉著眼睛、高舉雙手，背景是粉紅色。" },
    { id: "s2-still-ep24a", season: "s2", type: "still", ep: 24, name: "沙灘上的黑色鯨魚", img: "img/s2_stills/ep24_a.jpg", blurb: "第24集〈來自大海的萌可〉", intro: "一條光澤黑亮的大鯨魚擱在沙灘上，旁邊是岩石峭壁，天空湛藍。" },
    { id: "s2-still-ep24b", season: "s2", type: "still", ep: 24, name: "眺望大海", img: "img/s2_stills/ep24_b.jpg", blurb: "第24集〈來自大海的萌可〉", intro: "一隻梳著橙色雙馬尾、戴藍白色帽子的萌可背向鏡頭，望著大海。" },
    { id: "s2-still-ep25a", season: "s2", type: "still", ep: 25, name: "騎單車遠去", img: "img/s2_stills/ep25_a.jpg", blurb: "第25集〈以皇室萌可之名〉", intro: "粉紅髮的女孩騎著粉紅色的單車，沿著色彩繽紛的城鎮街道離去。" },
    { id: "s2-still-ep25b", season: "s2", type: "still", ep: 25, name: "長滿藤蔓的街道", img: "img/s2_stills/ep25_b.jpg", blurb: "第25集〈以皇室萌可之名〉", intro: "從一隻粉紅色萌可身後的低角度望去，街道上長滿了巨大的帶刺紫色藤蔓和大朵的花。" },
    { id: "s2-still-ep26a", season: "s2", type: "still", ep: 26, name: "手持魔杖的小萌可", img: "img/s2_stills/ep26_a.jpg", blurb: "第26集〈神聖公主〉", intro: "一隻頭上有粉紅色漩渦、梳著深色雙馬尾、繫著黑色蝴蝶結的紫色小萌可，手持紅色心形魔杖站在橙色平面上，背景是閃爍的粉紅色星空。" },
    { id: "s2-still-ep26b", season: "s2", type: "still", ep: 26, name: "公園裡的擁抱", img: "img/s2_stills/ep26_b.jpg", blurb: "第26集〈神聖公主〉", intro: "三個人背向鏡頭在公園裡擁抱，旁邊的石台上有一個籃子，裡面坐著四隻小萌可。" },

    // ---- 第三季《閃亮寶石》：20 萌可（圖片來自 img/s3_gem/，名稱與次序來自 manifest.json；簡介為用戶確認的 blurb）----
    { id: "s3-m-01", season: "s3", type: "momoke", category: "royal", name: "愛心萌可", img: "img/s3_gem/00_aixin_gem.jpg", blurb: "本季換成豎琴造型，善良又重感情，句尾「啾」！", princess: "s3-p-01" },
    { id: "s3-m-02", season: "s3", type: "momoke", category: "royal", name: "笑笑萌可", img: "img/s3_gem/01_xiaoxiao.jpg", blurb: "代表笑容，拿著禮炮煙花，總是笑眯眯，句尾「笑笑」！", princess: "s3-p-02" },
    { id: "s3-m-03", season: "s3", type: "momoke", category: "royal", name: "信信萌可", img: "img/s3_gem/02_xinxin.jpg", blurb: "代表信任，撐著雨傘，憨厚純真，句尾「真的」！", princess: "s3-p-04" },
    { id: "s3-m-04", season: "s3", type: "momoke", category: "royal", name: "贊贊萌可", img: "img/s3_gem/03_zanzan.jpg", blurb: "代表善良，拿著梳子，親切和藹，句尾「贊贊」！", princess: "s3-p-03" },
    { id: "s3-m-05", season: "s3", type: "momoke", category: "gem", name: "嘻嘻萌可", img: "img/s3_gem/04_xixi.jpg", blurb: "愛惡作劇，揮著羽毛扇子。" },
    { id: "s3-m-06", season: "s3", type: "momoke", category: "gem", name: "弱弱萌可", img: "img/s3_gem/05_ruoruo.jpg", blurb: "容易覺得痛，貼著創可貼。" },
    { id: "s3-m-07", season: "s3", type: "momoke", category: "gem", name: "願望萌可", img: "img/s3_gem/06_yuanwang.jpg", blurb: "會實現願望，提著神燈。" },
    { id: "s3-m-08", season: "s3", type: "momoke", category: "gem", name: "安慰萌可", img: "img/s3_gem/07_anwei.jpg", blurb: "最愛安慰別人，裹著毯子。" },
    { id: "s3-m-09", season: "s3", type: "momoke", category: "gem", name: "躲躲萌可", img: "img/s3_gem/08_duoduo.jpg", blurb: "很膽小，抱著手風琴。" },
    { id: "s3-m-10", season: "s3", type: "momoke", category: "gem", name: "淨淨萌可", img: "img/s3_gem/09_jingjing.jpg", blurb: "最愛整潔，拿著掃帚。" },
    { id: "s3-m-11", season: "s3", type: "momoke", category: "gem", name: "美味萌可", img: "img/s3_gem/10_meiwei.jpg", blurb: "很懂品味，拿著湯勺。" },
    { id: "s3-m-12", season: "s3", type: "momoke", category: "gem", name: "暖暖萌可", img: "img/s3_gem/11_nuannuan.jpg", blurb: "帶來温暖，拿著編織針。" },
    { id: "s3-m-13", season: "s3", type: "momoke", category: "gem", name: "筆記萌可", img: "img/s3_gem/12_biji.jpg", blurb: "做事很慎密，拿著筆記本和筆。" },
    { id: "s3-m-14", season: "s3", type: "momoke", category: "gem", name: "公主萌可", img: "img/s3_gem/13_gongzhu.jpg", blurb: "舉止優雅，拿著權杖。" },
    { id: "s3-m-15", season: "s3", type: "momoke", category: "gem", name: "雙雙萌可", img: "img/s3_gem/14_shuangshuang.jpg", blurb: "喜歡成雙成對，拿著響板。" },
    { id: "s3-m-16", season: "s3", type: "momoke", category: "gem", name: "分享萌可", img: "img/s3_gem/15_fenxiang.jpg", blurb: "最愛分享，提著禮物盒。" },
    { id: "s3-m-17", season: "s3", type: "momoke", category: "gem", name: "雕刻萌可", img: "img/s3_gem/16_diaoke.jpg", blurb: "很有創造力，拿著錘子。" },
    { id: "s3-m-18", season: "s3", type: "momoke", category: "gem", name: "芭蕾萌可", img: "img/s3_gem/17_balei.jpg", blurb: "最愛芭蕾舞，捧著水晶球。" },
    { id: "s3-m-19", season: "s3", type: "momoke", category: "gem", name: "神奇萌可", img: "img/s3_gem/18_shenqi.jpg", blurb: "很有英雄氣概，拿著迴旋鏢。" },
    { id: "s3-m-20", season: "s3", type: "momoke", category: "villain", name: "奉獻萌可", img: "img/s3_gem/19_fengxian.jpg", blurb: "戴面具時是假面萌可，很疼愛珍珠，句尾「棒棒」！" },

    // ---- 第三季：4 公主（圖片來自 img/s3_gem_princess/；鑽石←愛心、水晶←笑笑、翡翠←贊贊、藍寶石←信信）----
    { id: "s3-p-01", season: "s3", type: "princess", name: "鑽石公主", royal: "s3-m-01", img: "img/s3_gem_princess/01_zuanshi.jpg", blurb: "樂美和愛心萌可一起變身成鑽石公主！" },
    { id: "s3-p-02", season: "s3", type: "princess", name: "水晶公主", royal: "s3-m-02", img: "img/s3_gem_princess/02_shuijing.jpg", blurb: "樂美和笑笑萌可一起變身成水晶公主！" },
    { id: "s3-p-03", season: "s3", type: "princess", name: "翡翠公主", royal: "s3-m-04", img: "img/s3_gem_princess/03_feicui.jpg", blurb: "樂美和贊贊萌可一起變身成翡翠公主！" },
    { id: "s3-p-04", season: "s3", type: "princess", name: "藍寶石公主", royal: "s3-m-03", img: "img/s3_gem_princess/04_lanshiba.jpg", blurb: "樂美和信信萌可一起變身成藍寶石公主！" },

    // ---- 第三季：52 張劇照（每集 a、b 兩張）。畫冊格子只顯示「第 N 集」；檢視／獲得／輪播的集名來自 blurb，不用 name。name / blurb 保留集數標題 ----
    { id: "s3-still-ep01a", season: "s3", type: "still", ep: 1, name: "閃閃亮亮，寶石萌可", img: "img/s3_gem_stills/ep01_a.jpg", blurb: "第1集〈閃閃亮亮，寶石萌可〉", intro: "" },
    { id: "s3-still-ep01b", season: "s3", type: "still", ep: 1, name: "閃閃亮亮，寶石萌可", img: "img/s3_gem_stills/ep01_b.jpg", blurb: "第1集〈閃閃亮亮，寶石萌可〉", intro: "" },
    { id: "s3-still-ep02a", season: "s3", type: "still", ep: 2, name: "萌可學校開學！", img: "img/s3_gem_stills/ep02_a.jpg", blurb: "第2集〈萌可學校開學！〉", intro: "" },
    { id: "s3-still-ep02b", season: "s3", type: "still", ep: 2, name: "萌可學校開學！", img: "img/s3_gem_stills/ep02_b.jpg", blurb: "第2集〈萌可學校開學！〉", intro: "" },
    { id: "s3-still-ep03a", season: "s3", type: "still", ep: 3, name: "忍耐癢癢大對決", img: "img/s3_gem_stills/ep03_a.jpg", blurb: "第3集〈忍耐癢癢大對決〉", intro: "" },
    { id: "s3-still-ep03b", season: "s3", type: "still", ep: 3, name: "忍耐癢癢大對決", img: "img/s3_gem_stills/ep03_b.jpg", blurb: "第3集〈忍耐癢癢大對決〉", intro: "" },
    { id: "s3-still-ep04a", season: "s3", type: "still", ep: 4, name: "哎呀哎呀不要裝了", img: "img/s3_gem_stills/ep04_a.jpg", blurb: "第4集〈哎呀哎呀不要裝了〉", intro: "" },
    { id: "s3-still-ep04b", season: "s3", type: "still", ep: 4, name: "哎呀哎呀不要裝了", img: "img/s3_gem_stills/ep04_b.jpg", blurb: "第4集〈哎呀哎呀不要裝了〉", intro: "" },
    { id: "s3-still-ep05a", season: "s3", type: "still", ep: 5, name: "願望萌可的三個心願", img: "img/s3_gem_stills/ep05_a.jpg", blurb: "第5集〈願望萌可的三個心願〉", intro: "" },
    { id: "s3-still-ep05b", season: "s3", type: "still", ep: 5, name: "願望萌可的三個心願", img: "img/s3_gem_stills/ep05_b.jpg", blurb: "第5集〈願望萌可的三個心願〉", intro: "" },
    { id: "s3-still-ep06a", season: "s3", type: "still", ep: 6, name: "拍拍，我來安慰你", img: "img/s3_gem_stills/ep06_a.jpg", blurb: "第6集〈拍拍，我來安慰你〉", intro: "" },
    { id: "s3-still-ep06b", season: "s3", type: "still", ep: 6, name: "拍拍，我來安慰你", img: "img/s3_gem_stills/ep06_b.jpg", blurb: "第6集〈拍拍，我來安慰你〉", intro: "" },
    { id: "s3-still-ep07a", season: "s3", type: "still", ep: 7, name: "樂美不見了", img: "img/s3_gem_stills/ep07_a.jpg", blurb: "第7集〈樂美不見了〉", intro: "" },
    { id: "s3-still-ep07b", season: "s3", type: "still", ep: 7, name: "樂美不見了", img: "img/s3_gem_stills/ep07_b.jpg", blurb: "第7集〈樂美不見了〉", intro: "" },
    { id: "s3-still-ep08a", season: "s3", type: "still", ep: 8, name: "乾淨到閃閃發光", img: "img/s3_gem_stills/ep08_a.jpg", blurb: "第8集〈乾淨到閃閃發光〉", intro: "" },
    { id: "s3-still-ep08b", season: "s3", type: "still", ep: 8, name: "乾淨到閃閃發光", img: "img/s3_gem_stills/ep08_b.jpg", blurb: "第8集〈乾淨到閃閃發光〉", intro: "" },
    { id: "s3-still-ep09a", season: "s3", type: "still", ep: 9, name: "美味萌可是最棒的料理老師", img: "img/s3_gem_stills/ep09_a.jpg", blurb: "第9集〈美味萌可是最棒的料理老師〉", intro: "" },
    { id: "s3-still-ep09b", season: "s3", type: "still", ep: 9, name: "美味萌可是最棒的料理老師", img: "img/s3_gem_stills/ep09_b.jpg", blurb: "第9集〈美味萌可是最棒的料理老師〉", intro: "" },
    { id: "s3-still-ep10a", season: "s3", type: "still", ep: 10, name: "信信萌可倒下了", img: "img/s3_gem_stills/ep10_a.jpg", blurb: "第10集〈信信萌可倒下了〉", intro: "" },
    { id: "s3-still-ep10b", season: "s3", type: "still", ep: 10, name: "信信萌可倒下了", img: "img/s3_gem_stills/ep10_b.jpg", blurb: "第10集〈信信萌可倒下了〉", intro: "" },
    { id: "s3-still-ep11a", season: "s3", type: "still", ep: 11, name: "愛心萌可變成了毛線娃娃", img: "img/s3_gem_stills/ep11_a.jpg", blurb: "第11集〈愛心萌可變成了毛線娃娃〉", intro: "" },
    { id: "s3-still-ep11b", season: "s3", type: "still", ep: 11, name: "愛心萌可變成了毛線娃娃", img: "img/s3_gem_stills/ep11_b.jpg", blurb: "第11集〈愛心萌可變成了毛線娃娃〉", intro: "" },
    { id: "s3-still-ep12a", season: "s3", type: "still", ep: 12, name: "熊娃娃活了？", img: "img/s3_gem_stills/ep12_a.jpg", blurb: "第12集〈熊娃娃活了？〉", intro: "" },
    { id: "s3-still-ep12b", season: "s3", type: "still", ep: 12, name: "熊娃娃活了？", img: "img/s3_gem_stills/ep12_b.jpg", blurb: "第12集〈熊娃娃活了？〉", intro: "" },
    { id: "s3-still-ep13a", season: "s3", type: "still", ep: 13, name: "第二位公主", img: "img/s3_gem_stills/ep13_a.jpg", blurb: "第13集〈第二位公主〉", intro: "" },
    { id: "s3-still-ep13b", season: "s3", type: "still", ep: 13, name: "第二位公主", img: "img/s3_gem_stills/ep13_b.jpg", blurb: "第13集〈第二位公主〉", intro: "" },
    { id: "s3-still-ep14a", season: "s3", type: "still", ep: 14, name: "筆記萌可的筆記", img: "img/s3_gem_stills/ep14_a.jpg", blurb: "第14集〈筆記萌可的筆記〉", intro: "" },
    { id: "s3-still-ep14b", season: "s3", type: "still", ep: 14, name: "筆記萌可的筆記", img: "img/s3_gem_stills/ep14_b.jpg", blurb: "第14集〈筆記萌可的筆記〉", intro: "" },
    { id: "s3-still-ep15a", season: "s3", type: "still", ep: 15, name: "皇室萌可大對決", img: "img/s3_gem_stills/ep15_a.jpg", blurb: "第15集〈皇室萌可大對決〉", intro: "" },
    { id: "s3-still-ep15b", season: "s3", type: "still", ep: 15, name: "皇室萌可大對決", img: "img/s3_gem_stills/ep15_b.jpg", blurb: "第15集〈皇室萌可大對決〉", intro: "" },
    { id: "s3-still-ep16a", season: "s3", type: "still", ep: 16, name: "愛心玫瑰烘焙店變成了皇宮", img: "img/s3_gem_stills/ep16_a.jpg", blurb: "第16集〈愛心玫瑰烘焙店變成了皇宮〉", intro: "" },
    { id: "s3-still-ep16b", season: "s3", type: "still", ep: 16, name: "愛心玫瑰烘焙店變成了皇宮", img: "img/s3_gem_stills/ep16_b.jpg", blurb: "第16集〈愛心玫瑰烘焙店變成了皇宮〉", intro: "" },
    { id: "s3-still-ep17a", season: "s3", type: "still", ep: 17, name: "寶石萌可被偷了", img: "img/s3_gem_stills/ep17_a.jpg", blurb: "第17集〈寶石萌可被偷了〉", intro: "" },
    { id: "s3-still-ep17b", season: "s3", type: "still", ep: 17, name: "寶石萌可被偷了", img: "img/s3_gem_stills/ep17_b.jpg", blurb: "第17集〈寶石萌可被偷了〉", intro: "" },
    { id: "s3-still-ep18a", season: "s3", type: "still", ep: 18, name: "誰是真正的愛心萌可", img: "img/s3_gem_stills/ep18_a.jpg", blurb: "第18集〈誰是真正的愛心萌可〉", intro: "" },
    { id: "s3-still-ep18b", season: "s3", type: "still", ep: 18, name: "誰是真正的愛心萌可", img: "img/s3_gem_stills/ep18_b.jpg", blurb: "第18集〈誰是真正的愛心萌可〉", intro: "" },
    { id: "s3-still-ep19a", season: "s3", type: "still", ep: 19, name: "尋找禮物盒", img: "img/s3_gem_stills/ep19_a.jpg", blurb: "第19集〈尋找禮物盒〉", intro: "" },
    { id: "s3-still-ep19b", season: "s3", type: "still", ep: 19, name: "尋找禮物盒", img: "img/s3_gem_stills/ep19_b.jpg", blurb: "第19集〈尋找禮物盒〉", intro: "" },
    { id: "s3-still-ep20a", season: "s3", type: "still", ep: 20, name: "我要刻雕像，當當", img: "img/s3_gem_stills/ep20_a.jpg", blurb: "第20集〈我要刻雕像，當當〉", intro: "" },
    { id: "s3-still-ep20b", season: "s3", type: "still", ep: 20, name: "我要刻雕像，當當", img: "img/s3_gem_stills/ep20_b.jpg", blurb: "第20集〈我要刻雕像，當當〉", intro: "" },
    { id: "s3-still-ep21a", season: "s3", type: "still", ep: 21, name: "危險的郊遊", img: "img/s3_gem_stills/ep21_a.jpg", blurb: "第21集〈危險的郊遊〉", intro: "" },
    { id: "s3-still-ep21b", season: "s3", type: "still", ep: 21, name: "危險的郊遊", img: "img/s3_gem_stills/ep21_b.jpg", blurb: "第21集〈危險的郊遊〉", intro: "" },
    { id: "s3-still-ep22a", season: "s3", type: "still", ep: 22, name: "萌可芭蕾舞團成立", img: "img/s3_gem_stills/ep22_a.jpg", blurb: "第22集〈萌可芭蕾舞團成立〉", intro: "" },
    { id: "s3-still-ep22b", season: "s3", type: "still", ep: 22, name: "萌可芭蕾舞團成立", img: "img/s3_gem_stills/ep22_b.jpg", blurb: "第22集〈萌可芭蕾舞團成立〉", intro: "" },
    { id: "s3-still-ep23a", season: "s3", type: "still", ep: 23, name: "英雄型萌可 神奇萌可", img: "img/s3_gem_stills/ep23_a.jpg", blurb: "第23集〈英雄型萌可 神奇萌可〉", intro: "" },
    { id: "s3-still-ep23b", season: "s3", type: "still", ep: 23, name: "英雄型萌可 神奇萌可", img: "img/s3_gem_stills/ep23_b.jpg", blurb: "第23集〈英雄型萌可 神奇萌可〉", intro: "" },
    { id: "s3-still-ep24a", season: "s3", type: "still", ep: 24, name: "萌可學校畢業儀式", img: "img/s3_gem_stills/ep24_a.jpg", blurb: "第24集〈萌可學校畢業儀式〉", intro: "" },
    { id: "s3-still-ep24b", season: "s3", type: "still", ep: 24, name: "萌可學校畢業儀式", img: "img/s3_gem_stills/ep24_b.jpg", blurb: "第24集〈萌可學校畢業儀式〉", intro: "" },
    { id: "s3-still-ep25a", season: "s3", type: "still", ep: 25, name: "陷入危機的愛心萌可", img: "img/s3_gem_stills/ep25_a.jpg", blurb: "第25集〈陷入危機的愛心萌可〉", intro: "" },
    { id: "s3-still-ep25b", season: "s3", type: "still", ep: 25, name: "陷入危機的愛心萌可", img: "img/s3_gem_stills/ep25_b.jpg", blurb: "第25集〈陷入危機的愛心萌可〉", intro: "" },
    { id: "s3-still-ep26a", season: "s3", type: "still", ep: 26, name: "寶石森林恢復如初", img: "img/s3_gem_stills/ep26_a.jpg", blurb: "第26集〈寶石森林恢復如初〉", intro: "" },
    { id: "s3-still-ep26b", season: "s3", type: "still", ep: 26, name: "寶石森林恢復如初", img: "img/s3_gem_stills/ep26_b.jpg", blurb: "第26集〈寶石森林恢復如初〉", intro: "" },

    // ---- 第四季《魔法鑰匙》：21 萌可（圖片來自 img/s4/；簡介為已確認 blurbs_draft.json 原文）----
    { id: "s4-m-00", season: "s4", type: "momoke", category: "royal", name: "愛心萌可", img: "img/s4/00_aixin_s3.jpg", blurb: "本季換成花飾與蓬裙，拿著香水瓶，善良又重感情，句尾「啾」！", princess: "s4-p-01" },
    { id: "s4-m-01", season: "s4", type: "momoke", category: "royal", name: "好好萌可", img: "img/s4/01_haohao.jpg", blurb: "溫柔體貼又愛和平，抱著雪人玩偶，句尾「好好」！", princess: "s4-p-04" },
    { id: "s4-m-02", season: "s4", type: "momoke", category: "royal", name: "熱情萌可", img: "img/s4/02_reqing.jpg", blurb: "充滿熱情卻有點急性子，拿著手鏡，句尾「啦啦」！", princess: "s4-p-02" },
    { id: "s4-m-03", season: "s4", type: "momoke", category: "royal", name: "誠實萌可", img: "img/s4/03_chengshi.jpg", blurb: "愛發牢騷卻很誠實，拿著棉花糖，句尾「誠實」！", princess: "s4-p-03" },
    { id: "s4-m-04", season: "s4", type: "momoke", category: "royal", name: "幸運萌可", img: "img/s4/04_xingyun.jpg", blurb: "代表幸運，拿著幸運魔杖，起初被關在箱子裏。", princess: "s4-p-05" },
    { id: "s4-m-05", season: "s4", type: "momoke", category: "key", name: "快快萌可", img: "img/s4/05_kuaikuai.jpg", blurb: "做事總想快一點，拿著懷錶，句尾「快點」！" },
    { id: "s4-m-06", season: "s4", type: "momoke", category: "key", name: "吞吞萌可", img: "img/s4/06_tuntun.jpg", blurb: "最愛吃美食，拿著叉子和盤子，句尾「吞吞」！" },
    { id: "s4-m-07", season: "s4", type: "momoke", category: "key", name: "滅火萌可", img: "img/s4/07_miehuo.jpg", blurb: "很有責任心的小消防員，拿著滅火器，句尾「滅火」！" },
    { id: "s4-m-08", season: "s4", type: "momoke", category: "key", name: "醫生萌可", img: "img/s4/08_yisheng.jpg", blurb: "懵懵懂懂卻很關心病人，拿著醫藥箱，句尾「嗶卟」！" },
    { id: "s4-m-09", season: "s4", type: "momoke", category: "key", name: "加油萌可", img: "img/s4/09_jiayou.jpg", blurb: "最愛為大家加油，拿著綵帶球，句尾「加油」！" },
    { id: "s4-m-10", season: "s4", type: "momoke", category: "key", name: "修理萌可", img: "img/s4/10_xiuli.jpg", blurb: "最愛修理東西，拿著扳手和工具箱，句尾「修理」！" },
    { id: "s4-m-11", season: "s4", type: "momoke", category: "key", name: "發明萌可", img: "img/s4/11_faming.jpg", blurb: "愛嘗試新藥劑，拿著燒瓶和魔法杖，句尾「發明」！" },
    { id: "s4-m-12", season: "s4", type: "momoke", category: "key", name: "時尚萌可", img: "img/s4/12_shishang.jpg", blurb: "最愛設計衣服，拿著捲尺和人台模型，句尾「時尚」！" },
    { id: "s4-m-13", season: "s4", type: "momoke", category: "key", name: "警察萌可", img: "img/s4/13_jingcha.jpg", blurb: "很有正義感，拿著警哨和擴音器，句尾「站住」！" },
    { id: "s4-m-14", season: "s4", type: "momoke", category: "key", name: "人魚萌可", img: "img/s4/14_renyu.jpg", blurb: "最愛自由自在地游泳，拿著海螺，句尾「人魚」！" },
    { id: "s4-m-15", season: "s4", type: "momoke", category: "key", name: "派對萌可", img: "img/s4/15_paidui.jpg", blurb: "最愛開派對，拿著派對喇叭和氣球，句尾「派對」！" },
    { id: "s4-m-16", season: "s4", type: "momoke", category: "key", name: "美髮萌可", img: "img/s4/16_meifa.jpg", blurb: "最愛幫忙做造型，拿著剪刀和梳子，句尾「剪剪」！" },
    { id: "s4-m-17", season: "s4", type: "momoke", category: "key", name: "氣氣萌可", img: "img/s4/17_qiqi.jpg", blurb: "容易生氣，拿著棒棒糖，句尾「氣氣」！" },
    { id: "s4-m-18", season: "s4", type: "momoke", category: "key", name: "歌聲萌可", img: "img/s4/18_gesheng.jpg", blurb: "最愛唱歌拉琴，拿著小提琴和樂譜，句尾「啊啊」！" },
    { id: "s4-m-19", season: "s4", type: "momoke", category: "key", name: "滑冰萌可", img: "img/s4/19_huabing.jpg", blurb: "很優美的滑冰選手，拿著陀螺，句尾「轉轉」！" },
    { id: "s4-m-20", season: "s4", type: "momoke", category: "royal", name: "奉獻萌可", img: "img/s4/20_fengxian.jpg", blurb: "本季拿著黑珍珠權杖，很疼愛珍珠，句尾「棒棒」！", princess: "s4-p-06" },

    // ---- 第四季：6 公主（圖片來自 img/s4_princess/；一句話簡介，對齊第三季）----
    { id: "s4-p-01", season: "s4", type: "princess", name: "花神公主", royal: "s4-m-00", img: "img/s4_princess/01_huashen.jpg", blurb: "樂美和愛心萌可一起變身成花神公主！" },
    { id: "s4-p-02", season: "s4", type: "princess", name: "太陽公主", royal: "s4-m-02", img: "img/s4_princess/02_taiyang.jpg", blurb: "樂美和熱情萌可一起變身成太陽公主！" },
    { id: "s4-p-03", season: "s4", type: "princess", name: "彩雲公主", royal: "s4-m-03", img: "img/s4_princess/03_caiyun.jpg", blurb: "樂美和誠實萌可一起變身成彩雲公主！" },
    { id: "s4-p-04", season: "s4", type: "princess", name: "雪花公主", royal: "s4-m-01", img: "img/s4_princess/04_xuehua.jpg", blurb: "樂美和好好萌可一起變身成雪花公主！" },
    { id: "s4-p-05", season: "s4", type: "princess", name: "暮光公主", royal: "s4-m-04", img: "img/s4_princess/05_muguang.jpg", blurb: "樂美和幸運萌可一起變身成暮光公主！" },
    { id: "s4-p-06", season: "s4", type: "princess", name: "迷宮公主", royal: "s4-m-20", img: "img/s4_princess/06_migong.jpg", blurb: "珍珠和奉獻萌可一起變身成迷宮公主！" },

    // ---- 第四季：52 張劇照（每集 a、b 兩張）。畫冊格子只顯示「第 N 集」；檢視／獲得／輪播的集名來自 blurb，不用 name。name / blurb 保留集數標題 ----
    { id: "s4-still-ep01a", season: "s4", type: "still", ep: 1, name: "迷迷糊糊，鑰匙萌可", img: "img/s4_stills/ep01_a.jpg", blurb: "第1集〈迷迷糊糊，鑰匙萌可〉", intro: "" },
    { id: "s4-still-ep01b", season: "s4", type: "still", ep: 1, name: "迷迷糊糊，鑰匙萌可", img: "img/s4_stills/ep01_b.jpg", blurb: "第1集〈迷迷糊糊，鑰匙萌可〉", intro: "" },
    { id: "s4-still-ep02a", season: "s4", type: "still", ep: 2, name: "變身！花神公主", img: "img/s4_stills/ep02_a.jpg", blurb: "第2集〈變身！花神公主〉", intro: "" },
    { id: "s4-still-ep02b", season: "s4", type: "still", ep: 2, name: "變身！花神公主", img: "img/s4_stills/ep02_b.jpg", blurb: "第2集〈變身！花神公主〉", intro: "" },
    { id: "s4-still-ep03a", season: "s4", type: "still", ep: 3, name: "暴食很危險，吞吞", img: "img/s4_stills/ep03_a.jpg", blurb: "第3集〈暴食很危險，吞吞〉", intro: "" },
    { id: "s4-still-ep03b", season: "s4", type: "still", ep: 3, name: "暴食很危險，吞吞", img: "img/s4_stills/ep03_b.jpg", blurb: "第3集〈暴食很危險，吞吞〉", intro: "" },
    { id: "s4-still-ep04a", season: "s4", type: "still", ep: 4, name: "火熱滾燙的露營事件", img: "img/s4_stills/ep04_a.jpg", blurb: "第4集〈火熱滾燙的露營事件〉", intro: "" },
    { id: "s4-still-ep04b", season: "s4", type: "still", ep: 4, name: "火熱滾燙的露營事件", img: "img/s4_stills/ep04_b.jpg", blurb: "第4集〈火熱滾燙的露營事件〉", intro: "" },
    { id: "s4-still-ep05a", season: "s4", type: "still", ep: 5, name: "讓我來治癒你", img: "img/s4_stills/ep05_a.jpg", blurb: "第5集〈讓我來治癒你〉", intro: "" },
    { id: "s4-still-ep05b", season: "s4", type: "still", ep: 5, name: "讓我來治癒你", img: "img/s4_stills/ep05_b.jpg", blurb: "第5集〈讓我來治癒你〉", intro: "" },
    { id: "s4-still-ep06a", season: "s4", type: "still", ep: 6, name: "萌可醫院成立了", img: "img/s4_stills/ep06_a.jpg", blurb: "第6集〈萌可醫院成立了〉", intro: "" },
    { id: "s4-still-ep06b", season: "s4", type: "still", ep: 6, name: "萌可醫院成立了", img: "img/s4_stills/ep06_b.jpg", blurb: "第6集〈萌可醫院成立了〉", intro: "" },
    { id: "s4-still-ep07a", season: "s4", type: "still", ep: 7, name: "加油加油，需要鼓勵", img: "img/s4_stills/ep07_a.jpg", blurb: "第7集〈加油加油，需要鼓勵〉", intro: "" },
    { id: "s4-still-ep07b", season: "s4", type: "still", ep: 7, name: "加油加油，需要鼓勵", img: "img/s4_stills/ep07_b.jpg", blurb: "第7集〈加油加油，需要鼓勵〉", intro: "" },
    { id: "s4-still-ep08a", season: "s4", type: "still", ep: 8, name: "幫我修好，修理萌可", img: "img/s4_stills/ep08_a.jpg", blurb: "第8集〈幫我修好，修理萌可〉", intro: "" },
    { id: "s4-still-ep08b", season: "s4", type: "still", ep: 8, name: "幫我修好，修理萌可", img: "img/s4_stills/ep08_b.jpg", blurb: "第8集〈幫我修好，修理萌可〉", intro: "" },
    { id: "s4-still-ep09a", season: "s4", type: "still", ep: 9, name: "樂美和愛心萌可的身體互換了", img: "img/s4_stills/ep09_a.jpg", blurb: "第9集〈樂美和愛心萌可的身體互換了〉", intro: "" },
    { id: "s4-still-ep09b", season: "s4", type: "still", ep: 9, name: "樂美和愛心萌可的身體互換了", img: "img/s4_stills/ep09_b.jpg", blurb: "第9集〈樂美和愛心萌可的身體互換了〉", intro: "" },
    { id: "s4-still-ep10a", season: "s4", type: "still", ep: 10, name: "白雪樂美", img: "img/s4_stills/ep10_a.jpg", blurb: "第10集〈白雪樂美〉", intro: "" },
    { id: "s4-still-ep10b", season: "s4", type: "still", ep: 10, name: "白雪樂美", img: "img/s4_stills/ep10_b.jpg", blurb: "第10集〈白雪樂美〉", intro: "" },
    { id: "s4-still-ep11a", season: "s4", type: "still", ep: 11, name: "時尚萌可的服裝設計", img: "img/s4_stills/ep11_a.jpg", blurb: "第11集〈時尚萌可的服裝設計〉", intro: "" },
    { id: "s4-still-ep11b", season: "s4", type: "still", ep: 11, name: "時尚萌可的服裝設計", img: "img/s4_stills/ep11_b.jpg", blurb: "第11集〈時尚萌可的服裝設計〉", intro: "" },
    { id: "s4-still-ep12a", season: "s4", type: "still", ep: 12, name: "給我站住，警察萌可", img: "img/s4_stills/ep12_a.jpg", blurb: "第12集〈給我站住，警察萌可〉", intro: "" },
    { id: "s4-still-ep12b", season: "s4", type: "still", ep: 12, name: "給我站住，警察萌可", img: "img/s4_stills/ep12_b.jpg", blurb: "第12集〈給我站住，警察萌可〉", intro: "" },
    { id: "s4-still-ep13a", season: "s4", type: "still", ep: 13, name: "會闖禍的幸運餅乾", img: "img/s4_stills/ep13_a.jpg", blurb: "第13集〈會闖禍的幸運餅乾〉", intro: "" },
    { id: "s4-still-ep13b", season: "s4", type: "still", ep: 13, name: "會闖禍的幸運餅乾", img: "img/s4_stills/ep13_b.jpg", blurb: "第13集〈會闖禍的幸運餅乾〉", intro: "" },
    { id: "s4-still-ep14a", season: "s4", type: "still", ep: 14, name: "撲通撲通，人魚萌可", img: "img/s4_stills/ep14_a.jpg", blurb: "第14集〈撲通撲通，人魚萌可〉", intro: "" },
    { id: "s4-still-ep14b", season: "s4", type: "still", ep: 14, name: "撲通撲通，人魚萌可", img: "img/s4_stills/ep14_b.jpg", blurb: "第14集〈撲通撲通，人魚萌可〉", intro: "" },
    { id: "s4-still-ep15a", season: "s4", type: "still", ep: 15, name: "來場華麗的派對吧", img: "img/s4_stills/ep15_a.jpg", blurb: "第15集〈來場華麗的派對吧〉", intro: "" },
    { id: "s4-still-ep15b", season: "s4", type: "still", ep: 15, name: "來場華麗的派對吧", img: "img/s4_stills/ep15_b.jpg", blurb: "第15集〈來場華麗的派對吧〉", intro: "" },
    { id: "s4-still-ep16a", season: "s4", type: "still", ep: 16, name: "做個好髮型，美髮萌可", img: "img/s4_stills/ep16_a.jpg", blurb: "第16集〈做個好髮型，美髮萌可〉", intro: "" },
    { id: "s4-still-ep16b", season: "s4", type: "still", ep: 16, name: "做個好髮型，美髮萌可", img: "img/s4_stills/ep16_b.jpg", blurb: "第16集〈做個好髮型，美髮萌可〉", intro: "" },
    { id: "s4-still-ep17a", season: "s4", type: "still", ep: 17, name: "爸爸的照相機", img: "img/s4_stills/ep17_a.jpg", blurb: "第17集〈爸爸的照相機〉", intro: "" },
    { id: "s4-still-ep17b", season: "s4", type: "still", ep: 17, name: "爸爸的照相機", img: "img/s4_stills/ep17_b.jpg", blurb: "第17集〈爸爸的照相機〉", intro: "" },
    { id: "s4-still-ep18a", season: "s4", type: "still", ep: 18, name: "要耍小脾氣，氣氣萌可", img: "img/s4_stills/ep18_a.jpg", blurb: "第18集〈要耍小脾氣，氣氣萌可〉", intro: "" },
    { id: "s4-still-ep18b", season: "s4", type: "still", ep: 18, name: "要耍小脾氣，氣氣萌可", img: "img/s4_stills/ep18_b.jpg", blurb: "第18集〈要耍小脾氣，氣氣萌可〉", intro: "" },
    { id: "s4-still-ep19a", season: "s4", type: "still", ep: 19, name: "尋找樂美的項鍊", img: "img/s4_stills/ep19_a.jpg", blurb: "第19集〈尋找樂美的項鍊〉", intro: "" },
    { id: "s4-still-ep19b", season: "s4", type: "still", ep: 19, name: "尋找樂美的項鍊", img: "img/s4_stills/ep19_b.jpg", blurb: "第19集〈尋找樂美的項鍊〉", intro: "" },
    { id: "s4-still-ep20a", season: "s4", type: "still", ep: 20, name: "唱歌的歌聲萌可", img: "img/s4_stills/ep20_a.jpg", blurb: "第20集〈唱歌的歌聲萌可〉", intro: "" },
    { id: "s4-still-ep20b", season: "s4", type: "still", ep: 20, name: "唱歌的歌聲萌可", img: "img/s4_stills/ep20_b.jpg", blurb: "第20集〈唱歌的歌聲萌可〉", intro: "" },
    { id: "s4-still-ep21a", season: "s4", type: "still", ep: 21, name: "大家一起來玩吧，萌可遊樂園", img: "img/s4_stills/ep21_a.jpg", blurb: "第21集〈大家一起來玩吧，萌可遊樂園〉", intro: "" },
    { id: "s4-still-ep21b", season: "s4", type: "still", ep: 21, name: "大家一起來玩吧，萌可遊樂園", img: "img/s4_stills/ep21_b.jpg", blurb: "第21集〈大家一起來玩吧，萌可遊樂園〉", intro: "" },
    { id: "s4-still-ep22a", season: "s4", type: "still", ep: 22, name: "滑著冰，轉圈圈", img: "img/s4_stills/ep22_a.jpg", blurb: "第22集〈滑著冰，轉圈圈〉", intro: "" },
    { id: "s4-still-ep22b", season: "s4", type: "still", ep: 22, name: "滑著冰，轉圈圈", img: "img/s4_stills/ep22_b.jpg", blurb: "第22集〈滑著冰，轉圈圈〉", intro: "" },
    { id: "s4-still-ep23a", season: "s4", type: "still", ep: 23, name: "幸運萌可，登場！", img: "img/s4_stills/ep23_a.jpg", blurb: "第23集〈幸運萌可，登場！〉", intro: "" },
    { id: "s4-still-ep23b", season: "s4", type: "still", ep: 23, name: "幸運萌可，登場！", img: "img/s4_stills/ep23_b.jpg", blurb: "第23集〈幸運萌可，登場！〉", intro: "" },
    { id: "s4-still-ep24a", season: "s4", type: "still", ep: 24, name: "萌可時裝秀", img: "img/s4_stills/ep24_a.jpg", blurb: "第24集〈萌可時裝秀〉", intro: "" },
    { id: "s4-still-ep24b", season: "s4", type: "still", ep: 24, name: "萌可時裝秀", img: "img/s4_stills/ep24_b.jpg", blurb: "第24集〈萌可時裝秀〉", intro: "" },
    { id: "s4-still-ep25a", season: "s4", type: "still", ep: 25, name: "危機一觸即發，秘鑰之境", img: "img/s4_stills/ep25_a.jpg", blurb: "第25集〈危機一觸即發，秘鑰之境〉", intro: "" },
    { id: "s4-still-ep25b", season: "s4", type: "still", ep: 25, name: "危機一觸即發，秘鑰之境", img: "img/s4_stills/ep25_b.jpg", blurb: "第25集〈危機一觸即發，秘鑰之境〉", intro: "" },
    { id: "s4-still-ep26a", season: "s4", type: "still", ep: 26, name: "再見，鑰匙萌可", img: "img/s4_stills/ep26_a.jpg", blurb: "第26集〈再見，鑰匙萌可〉", intro: "" },
    { id: "s4-still-ep26b", season: "s4", type: "still", ep: 26, name: "再見，鑰匙萌可", img: "img/s4_stills/ep26_b.jpg", blurb: "第26集〈再見，鑰匙萌可〉", intro: "" },

    // ---- 第五季《魔法甜心》：22 萌可（圖片來自 img/s5/；文案與次序來自已確認 manifest.json）----
    { id: "s5-m-00", season: "s5", type: "momoke", category: "royal", name: "愛心萌可", img: "img/s5/00_aixin.jpg", blurb: "本季換成手鈴與草莓蛋糕造型，善良又重感情，句尾「啾」！", princess: "s5-p-01" },
    { id: "s5-m-01", season: "s5", type: "momoke", category: "royal", name: "綿綿萌可", img: "img/s5/01_mianmian.jpg", blurb: "代表棉花糖的皇室萌可，天真單純又愛吃，拿著魔棒與瓦罐，句尾「綿綿」！", princess: "s5-p-02" },
    { id: "s5-m-02", season: "s5", type: "momoke", category: "royal", name: "軟軟萌可", img: "img/s5/02_ruanruan.jpg", blurb: "代表果凍的皇室萌可，活潑急躁的假小子，拿著帶繩子彈力球，句尾「軟軟」！", princess: "s5-p-03" },
    { id: "s5-m-03", season: "s5", type: "momoke", category: "royal", name: "閃閃萌可", img: "img/s5/03_shanshan.jpg", blurb: "代表冰淇淋的皇室萌可，積極樂觀又懂得包容，戴甜筒帽、帶著冰淇淋精靈，句尾「閃閃」！", princess: "s5-p-04" },
    { id: "s5-m-04", season: "s5", type: "momoke", category: "legend", name: "甜甜萌可", img: "img/s5/04_tiantian.jpg", blurb: "代表櫻桃芭菲的傳奇萌可，溫柔甜蜜，拿著愛心魔杖，是甜心水晶球的守護者之一。" },
    { id: "s5-m-05", season: "s5", type: "momoke", category: "legend", name: "酸酸萌可", img: "img/s5/05_suansuan.jpg", blurb: "代表橙子芭菲的傳奇萌可，高傲清新，拿著星星魔杖，是甜心水晶球的守護者之一。" },
    { id: "s5-m-06", season: "s5", type: "momoke", category: "villain", name: "泡泡萌可", img: "img/s5/06_paopao.jpg", blurb: "本季反派，甜點是泡泡糖，拿著泡泡糖機，句尾「噗噗」！" },
    { id: "s5-m-07", season: "s5", type: "momoke", category: "dessert", name: "糖糖萌可", img: "img/s5/07_tangtang.jpg", blurb: "甜心萌可，甜點是糖果，拿著萬聖節糖果籃，代表真誠，句尾「糖糖」！" },
    { id: "s5-m-08", season: "s5", type: "momoke", category: "dessert", name: "奶油萌可", img: "img/s5/08_naiyou.jpg", blurb: "甜心萌可，甜點是蛋白酥皮，拿著打蛋器，代表裝飾，句尾「奶油」！" },
    { id: "s5-m-09", season: "s5", type: "momoke", category: "dessert", name: "夾心萌可", img: "img/s5/09_jiaxin.jpg", blurb: "甜心萌可，甜點是夾心餅乾，拿著奶油抹刀，代表親密，句尾「夾心」！" },
    { id: "s5-m-10", season: "s5", type: "momoke", category: "dessert", name: "甜甜圈萌可", img: "img/s5/10_tiantianquan.jpg", blurb: "甜心萌可，甜點是甜甜圈，拿著甜甜圈，代表精神飽滿，句尾「圈圈」！" },
    { id: "s5-m-11", season: "s5", type: "momoke", category: "dessert", name: "華夫萌可", img: "img/s5/11_huafu.jpg", blurb: "甜心萌可，甜點是華夫餅，拿著壓餅器，喜歡把東西變扁，句尾「華夫」！" },
    { id: "s5-m-12", season: "s5", type: "momoke", category: "dessert", name: "棒棒糖萌可", img: "img/s5/12_bangbangtang.jpg", blurb: "甜心萌可，甜點是棒棒糖，拿著風車，代表旋轉，句尾「轉圈」！" },
    { id: "s5-m-13", season: "s5", type: "momoke", category: "dessert", name: "馬卡龍萌可", img: "img/s5/13_makalong.jpg", blurb: "甜心萌可，甜點是馬卡龍，拿著奶油裱花袋，喜歡改變顏色，句尾「馬卡」！" },
    { id: "s5-m-14", season: "s5", type: "momoke", category: "dessert", name: "鬆餅萌可", img: "img/s5/14_songbing.jpg", blurb: "甜心萌可，甜點是鬆餅，拿著平底鍋，代表整齊，句尾「鬆鬆」！" },
    { id: "s5-m-15", season: "s5", type: "momoke", category: "dessert", name: "蛋糕妹妹萌可", img: "img/s5/15_dangao_meimei.jpg", blurb: "甜心萌可，甜點是紙杯蛋糕，與弟弟形影不離，哭的時候會變大；尚不會說話，沒有口頭禪。" },
    { id: "s5-m-16", season: "s5", type: "momoke", category: "dessert", name: "蛋糕弟弟萌可", img: "img/s5/16_dangao_didi.jpg", blurb: "甜心萌可，甜點是紙杯蛋糕，與妹妹形影不離，哭的時候會變大；尚不會說話，沒有口頭禪。" },
    { id: "s5-m-17", season: "s5", type: "momoke", category: "dessert", name: "酸奶萌可", img: "img/s5/17_suannai.jpg", blurb: "甜心萌可，甜點是酸奶，拿著木勺與酸奶羊，能讓人入睡，句尾「酸奶」！" },
    { id: "s5-m-18", season: "s5", type: "momoke", category: "dessert", name: "冰沙萌可", img: "img/s5/18_bingsha.jpg", blurb: "甜心萌可，甜點是冰沙，乘雪橇、戴雪花髮卡，能下雪與冰凍，句尾「冰沙」！" },
    { id: "s5-m-19", season: "s5", type: "momoke", category: "dessert", name: "布丁萌可", img: "img/s5/19_buding.jpg", blurb: "甜心萌可，甜點是布丁，拿著保溫杯，心軟又脆弱，句尾「布丁」！" },
    { id: "s5-m-20", season: "s5", type: "momoke", category: "dessert", name: "棉花糖萌可", img: "img/s5/20_mianhuatang.jpg", blurb: "甜心萌可，甜點是棉花軟糖，拿著軟糖玩偶，代表柔軟，句尾「棉花糖」！" },
    { id: "s5-m-21", season: "s5", type: "momoke", category: "dessert", name: "巧克力萌可", img: "img/s5/21_qiaokeli.jpg", blurb: "甜心萌可，甜點是巧克力，戴巧克力帽子，代表和諧，句尾「巧克力」！" },

    // ---- 第五季：5 公主（圖片來自 img/s5_princess/；夢幻彩虹公主為甜甜＋酸酸雙傳奇合體）----
    { id: "s5-p-01", season: "s5", type: "princess", name: "甜心公主", royal: "s5-m-00", img: "img/s5_princess/01_tianxin.jpg", blurb: "樂美和愛心萌可一起變身成甜心公主！" },
    { id: "s5-p-02", season: "s5", type: "princess", name: "棉花糖公主", royal: "s5-m-01", img: "img/s5_princess/02_mianhuatang.jpg", blurb: "樂美和綿綿萌可一起變身成棉花糖公主！" },
    { id: "s5-p-03", season: "s5", type: "princess", name: "果凍公主", royal: "s5-m-02", img: "img/s5_princess/03_guodong.jpg", blurb: "樂美和軟軟萌可一起變身成果凍公主！" },
    { id: "s5-p-04", season: "s5", type: "princess", name: "冰淇淋公主", royal: "s5-m-03", img: "img/s5_princess/04_bingqilin.jpg", blurb: "樂美和閃閃萌可一起變身成冰淇淋公主！" },
    { id: "s5-p-05", season: "s5", type: "princess", name: "夢幻彩虹公主", royals: ["s5-m-04", "s5-m-05"], img: "img/s5_princess/05_menghuan_caihong.jpg", blurb: "樂美和甜甜萌可、酸酸萌可一起變身成夢幻彩虹公主！" },

    // ---- 第五季：52 張劇照（每集 a、b 兩張）。畫冊格子只顯示「第 N 集」；檢視／獲得／輪播分兩行顯示集數與 blurb 裡的官方集名 ----
    { id: "s5-still-ep01a", season: "s5", type: "still", ep: 1, name: "第1集", img: "img/s5_stills/ep01_a.jpg", blurb: "第1集〈甜心魔法危機！甜心萌可〉", intro: "" },
    { id: "s5-still-ep01b", season: "s5", type: "still", ep: 1, name: "第1集", img: "img/s5_stills/ep01_b.jpg", blurb: "第1集〈甜心魔法危機！甜心萌可〉", intro: "" },
    { id: "s5-still-ep02a", season: "s5", type: "still", ep: 2, name: "第2集", img: "img/s5_stills/ep02_a.jpg", blurb: "第2集〈變身！甜心公主〉", intro: "" },
    { id: "s5-still-ep02b", season: "s5", type: "still", ep: 2, name: "第2集", img: "img/s5_stills/ep02_b.jpg", blurb: "第2集〈變身！甜心公主〉", intro: "" },
    { id: "s5-still-ep03a", season: "s5", type: "still", ep: 3, name: "第3集", img: "img/s5_stills/ep03_a.jpg", blurb: "第3集〈漂漂亮亮地裝飾吧，奶油！〉", intro: "" },
    { id: "s5-still-ep03b", season: "s5", type: "still", ep: 3, name: "第3集", img: "img/s5_stills/ep03_b.jpg", blurb: "第3集〈漂漂亮亮地裝飾吧，奶油！〉", intro: "" },
    { id: "s5-still-ep04a", season: "s5", type: "still", ep: 4, name: "第4集", img: "img/s5_stills/ep04_a.jpg", blurb: "第4集〈夾心餅乾的秘密，夾心萌可！〉", intro: "" },
    { id: "s5-still-ep04b", season: "s5", type: "still", ep: 4, name: "第4集", img: "img/s5_stills/ep04_b.jpg", blurb: "第4集〈夾心餅乾的秘密，夾心萌可！〉", intro: "" },
    { id: "s5-still-ep05a", season: "s5", type: "still", ep: 5, name: "第5集", img: "img/s5_stills/ep05_a.jpg", blurb: "第5集〈泡泡萌可與甜心水晶球〉", intro: "" },
    { id: "s5-still-ep05b", season: "s5", type: "still", ep: 5, name: "第5集", img: "img/s5_stills/ep05_b.jpg", blurb: "第5集〈泡泡萌可與甜心水晶球〉", intro: "" },
    { id: "s5-still-ep06a", season: "s5", type: "still", ep: 6, name: "第6集", img: "img/s5_stills/ep06_a.jpg", blurb: "第6集〈我也是皇室萌可，圈圈！〉", intro: "" },
    { id: "s5-still-ep06b", season: "s5", type: "still", ep: 6, name: "第6集", img: "img/s5_stills/ep06_b.jpg", blurb: "第6集〈我也是皇室萌可，圈圈！〉", intro: "" },
    { id: "s5-still-ep07a", season: "s5", type: "still", ep: 7, name: "第7集", img: "img/s5_stills/ep07_a.jpg", blurb: "第7集〈全部變薄薄吧！華夫萌可！〉", intro: "" },
    { id: "s5-still-ep07b", season: "s5", type: "still", ep: 7, name: "第7集", img: "img/s5_stills/ep07_b.jpg", blurb: "第7集〈全部變薄薄吧！華夫萌可！〉", intro: "" },
    { id: "s5-still-ep08a", season: "s5", type: "still", ep: 8, name: "第8集", img: "img/s5_stills/ep08_a.jpg", blurb: "第8集〈轉圈轉圈，棒棒糖萌可！〉", intro: "" },
    { id: "s5-still-ep08b", season: "s5", type: "still", ep: 8, name: "第8集", img: "img/s5_stills/ep08_b.jpg", blurb: "第8集〈轉圈轉圈，棒棒糖萌可！〉", intro: "" },
    { id: "s5-still-ep09a", season: "s5", type: "still", ep: 9, name: "第9集", img: "img/s5_stills/ep09_a.jpg", blurb: "第9集〈綿綿萌可和她的朋友們〉", intro: "" },
    { id: "s5-still-ep09b", season: "s5", type: "still", ep: 9, name: "第9集", img: "img/s5_stills/ep09_b.jpg", blurb: "第9集〈綿綿萌可和她的朋友們〉", intro: "" },
    { id: "s5-still-ep10a", season: "s5", type: "still", ep: 10, name: "第10集", img: "img/s5_stills/ep10_a.jpg", blurb: "第10集〈五彩繽紛，馬卡龍萌可〉", intro: "" },
    { id: "s5-still-ep10b", season: "s5", type: "still", ep: 10, name: "第10集", img: "img/s5_stills/ep10_b.jpg", blurb: "第10集〈五彩繽紛，馬卡龍萌可〉", intro: "" },
    { id: "s5-still-ep11a", season: "s5", type: "still", ep: 11, name: "第11集", img: "img/s5_stills/ep11_a.jpg", blurb: "第11集〈一層一層疊起來，鬆餅萌可〉", intro: "" },
    { id: "s5-still-ep11b", season: "s5", type: "still", ep: 11, name: "第11集", img: "img/s5_stills/ep11_b.jpg", blurb: "第11集〈一層一層疊起來，鬆餅萌可〉", intro: "" },
    { id: "s5-still-ep12a", season: "s5", type: "still", ep: 12, name: "第12集", img: "img/s5_stills/ep12_a.jpg", blurb: "第12集〈軟軟萌可的內心是軟軟的〉", intro: "" },
    { id: "s5-still-ep12b", season: "s5", type: "still", ep: 12, name: "第12集", img: "img/s5_stills/ep12_b.jpg", blurb: "第12集〈軟軟萌可的內心是軟軟的〉", intro: "" },
    { id: "s5-still-ep13a", season: "s5", type: "still", ep: 13, name: "第13集", img: "img/s5_stills/ep13_a.jpg", blurb: "第13集〈樂美來到甜心小鎮〉", intro: "" },
    { id: "s5-still-ep13b", season: "s5", type: "still", ep: 13, name: "第13集", img: "img/s5_stills/ep13_b.jpg", blurb: "第13集〈樂美來到甜心小鎮〉", intro: "" },
    { id: "s5-still-ep14a", season: "s5", type: "still", ep: 14, name: "第14集", img: "img/s5_stills/ep14_a.jpg", blurb: "第14集〈不要哭！蛋糕弟弟萌可，蛋糕妹妹萌可〉", intro: "" },
    { id: "s5-still-ep14b", season: "s5", type: "still", ep: 14, name: "第14集", img: "img/s5_stills/ep14_b.jpg", blurb: "第14集〈不要哭！蛋糕弟弟萌可，蛋糕妹妹萌可〉", intro: "" },
    { id: "s5-still-ep15a", season: "s5", type: "still", ep: 15, name: "第15集", img: "img/s5_stills/ep15_a.jpg", blurb: "第15集〈照看寶寶真累呀，圈圈〉", intro: "" },
    { id: "s5-still-ep15b", season: "s5", type: "still", ep: 15, name: "第15集", img: "img/s5_stills/ep15_b.jpg", blurb: "第15集〈照看寶寶真累呀，圈圈〉", intro: "" },
    { id: "s5-still-ep16a", season: "s5", type: "still", ep: 16, name: "第16集", img: "img/s5_stills/ep16_a.jpg", blurb: "第16集〈閃閃萌可，絕對不能放棄！〉", intro: "" },
    { id: "s5-still-ep16b", season: "s5", type: "still", ep: 16, name: "第16集", img: "img/s5_stills/ep16_b.jpg", blurb: "第16集〈閃閃萌可，絕對不能放棄！〉", intro: "" },
    { id: "s5-still-ep17a", season: "s5", type: "still", ep: 17, name: "第17集", img: "img/s5_stills/ep17_a.jpg", blurb: "第17集〈晚安嘍，哆來咪 酸奶〉", intro: "" },
    { id: "s5-still-ep17b", season: "s5", type: "still", ep: 17, name: "第17集", img: "img/s5_stills/ep17_b.jpg", blurb: "第17集〈晚安嘍，哆來咪 酸奶〉", intro: "" },
    { id: "s5-still-ep18a", season: "s5", type: "still", ep: 18, name: "第18集", img: "img/s5_stills/ep18_a.jpg", blurb: "第18集〈冰雪世界的公主，冰沙萌可〉", intro: "" },
    { id: "s5-still-ep18b", season: "s5", type: "still", ep: 18, name: "第18集", img: "img/s5_stills/ep18_b.jpg", blurb: "第18集〈冰雪世界的公主，冰沙萌可〉", intro: "" },
    { id: "s5-still-ep19a", season: "s5", type: "still", ep: 19, name: "第19集", img: "img/s5_stills/ep19_a.jpg", blurb: "第19集〈停不下來的舞蹈，布丁舞〉", intro: "" },
    { id: "s5-still-ep19b", season: "s5", type: "still", ep: 19, name: "第19集", img: "img/s5_stills/ep19_b.jpg", blurb: "第19集〈停不下來的舞蹈，布丁舞〉", intro: "" },
    { id: "s5-still-ep20a", season: "s5", type: "still", ep: 20, name: "第20集", img: "img/s5_stills/ep20_a.jpg", blurb: "第20集〈軟軟乎乎，棉花糖萌可〉", intro: "" },
    { id: "s5-still-ep20b", season: "s5", type: "still", ep: 20, name: "第20集", img: "img/s5_stills/ep20_b.jpg", blurb: "第20集〈軟軟乎乎，棉花糖萌可〉", intro: "" },
    { id: "s5-still-ep21a", season: "s5", type: "still", ep: 21, name: "第21集", img: "img/s5_stills/ep21_a.jpg", blurb: "第21集〈和和氣氣，巧克力帽子〉", intro: "" },
    { id: "s5-still-ep21b", season: "s5", type: "still", ep: 21, name: "第21集", img: "img/s5_stills/ep21_b.jpg", blurb: "第21集〈和和氣氣，巧克力帽子〉", intro: "" },
    { id: "s5-still-ep22a", season: "s5", type: "still", ep: 22, name: "第22集", img: "img/s5_stills/ep22_a.jpg", blurb: "第22集〈酸酸甜甜，傳奇萌可〉", intro: "" },
    { id: "s5-still-ep22b", season: "s5", type: "still", ep: 22, name: "第22集", img: "img/s5_stills/ep22_b.jpg", blurb: "第22集〈酸酸甜甜，傳奇萌可〉", intro: "" },
    { id: "s5-still-ep23a", season: "s5", type: "still", ep: 23, name: "第23集", img: "img/s5_stills/ep23_a.jpg", blurb: "第23集〈酸酸甜甜，甜心派對〉", intro: "" },
    { id: "s5-still-ep23b", season: "s5", type: "still", ep: 23, name: "第23集", img: "img/s5_stills/ep23_b.jpg", blurb: "第23集〈酸酸甜甜，甜心派對〉", intro: "" },
    { id: "s5-still-ep24a", season: "s5", type: "still", ep: 24, name: "第24集", img: "img/s5_stills/ep24_a.jpg", blurb: "第24集〈回來吧，泡泡萌可〉", intro: "" },
    { id: "s5-still-ep24b", season: "s5", type: "still", ep: 24, name: "第24集", img: "img/s5_stills/ep24_b.jpg", blurb: "第24集〈回來吧，泡泡萌可〉", intro: "" },
    { id: "s5-still-ep25a", season: "s5", type: "still", ep: 25, name: "第25集", img: "img/s5_stills/ep25_a.jpg", blurb: "第25集〈回家的路，困難重重〉", intro: "" },
    { id: "s5-still-ep25b", season: "s5", type: "still", ep: 25, name: "第25集", img: "img/s5_stills/ep25_b.jpg", blurb: "第25集〈回家的路，困難重重〉", intro: "" },
    { id: "s5-still-ep26a", season: "s5", type: "still", ep: 26, name: "第26集", img: "img/s5_stills/ep26_a.jpg", blurb: "第26集〈同心協力！夢幻彩虹公主〉", intro: "" },
    { id: "s5-still-ep26b", season: "s5", type: "still", ep: 26, name: "第26集", img: "img/s5_stills/ep26_b.jpg", blurb: "第26集〈同心協力！夢幻彩虹公主〉", intro: "" },
    ]
  };

  root.MOMOKE_DATA = DATA;
  if (typeof module !== "undefined" && module.exports) module.exports = DATA;
})(typeof self !== "undefined" ? self : this);
