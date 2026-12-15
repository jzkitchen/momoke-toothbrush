/*
 * 萌可刷牙 — 核心規則（純邏輯，不碰 DOM，可在 Node 測試）
 *   - 一天：凌晨 04:00 至翌日 04:00（裝置本地時間）
 *   - 早上時段 04:00–12:00；晚上時段 17:00–04:00（以開始刷牙的時間判斷；有預備倒數時見 brushStartTs()）
 *   - 每次在時段內完整刷牙 2 分鐘 → 得到一張卡；每個時段最多一張，每天最多兩張
 *   - 漏刷只是少一張卡，不會重設任何進度
 *
 * 資料格式（schema 2，localStorage 鍵 momoke-brush-state-v1）：
 *   { schema: 2,
 *     days: { "YYYY-MM-DD": { m, e, mc, ec, x } },   m/e：該時段第一次完成刷牙的時間；mc/ec：該時段得到的卡片 id；x：時段外刷牙次數
 *     collected: [ { id, t, d, s } ],                 按得到的次序；s："m" | "e" | null（舊資料 / 補發）
 *     pending: { id, n } | null,                      已決定但未完成的下一張卡（n = 決定時已收集的張數）
 *     news: ["s2"] }                                  （可省略）還沒有顯示過的「新一季開始」通知（季度 id）；顯示後移除
 * 第二季（74 張）：第一季集齊後開放；鬧鬧萌可變成幸福萌可 → s2-m-01 直接送出（applyUnlocks，不佔刷牙時段），
 * 下一次刷牙出陽光公主（皇室→公主）；神聖公主在其餘非最終卡集齊後出；妖妖萌可（s2-m-20）最後。
 * 第三季《閃亮寶石》（76 張）：第二季集齊後開放，進度 0/76。沒有變身贈卡；第一次刷牙才抽愛心萌可，
 * 下一張是鑽石公主；笑笑／信信／贊贊偏早，公主緊接其皇室萌可；寶石萌可與劇照在中段；奉獻萌可（s3-m-20）最後。
 * 第四季《魔法鑰匙》（79 張）：第三季集齊後開放，進度 0/79。沒有變身贈卡；第一次刷牙才抽愛心萌可，
 * 下一張是花神公主；好好／熱情／誠實在第 24 張內連同公主出完；幸運與鑰匙萌可在窗口之後，暮光緊接幸運；
 * 迷宮公主留到奉獻之前；奉獻萌可（s4-m-20）最後。
 * 第五季《魔法甜心》（79 張）：第四季集齊後開放，進度 0/79。沒有變身贈卡；第一次刷牙才抽愛心萌可，
 * 下一張是甜心公主；綿綿／軟軟／閃閃在第 24 張內連同公主出完；甜甜、酸酸與 15 隻甜心萌可在窗口之後，
 * 甜甜與酸酸兩位皆集齊後下一張立即出夢幻彩虹公主；泡泡萌可（s5-m-06）最後。
 * 進度資料格式仍是 schema 2，舊資料不用轉換（news 沒有就當作沒有；新卡為加項，不重設已收集的卡）。
 * 舊格式（schema 1）：days[k] = { m, e, cap, x }，由 migrateState() 轉換。
 */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory;
  else root.createMomokeLogic = factory;
})(typeof self !== "undefined" ? self : this, function createMomokeLogic(DATA) {
  "use strict";

  var SCHEMA = 2;
  var DAY_START_HOUR = 4;
  var MORNING = [4, 12];   // [start, end)
  var EVENING_START = 17;  // 17:00 → 04:00
  var BRUSH_MS = 120000;
  var ZONE_MS = 30000;

  var byId = {};
  DATA.items.forEach(function (it) { byId[it.id] = it; });
  var LEGACY = DATA.legacyIds || {};

  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }

  /** 以 04:00 為分界的「日子」代號 YYYY-MM-DD */
  function dayKey(ts) {
    var d = new Date(ts);
    if (d.getHours() < DAY_START_HOUR) d = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1, 12);
    return ymd(d);
  }

  /** "morning" | "evening" | null */
  function slotOf(ts) {
    var h = new Date(ts).getHours();
    if (h >= MORNING[0] && h < MORNING[1]) return "morning";
    if (h >= EVENING_START || h < DAY_START_HOUR) return "evening";
    return null;
  }
  var SLOT_KEYS = { morning: { done: "m", card: "mc" }, evening: { done: "e", card: "ec" } };

  function season(id) {
    for (var i = 0; i < DATA.seasons.length; i++) if (DATA.seasons[i].id === id) return DATA.seasons[i];
    return null;
  }
  function seasonItems(sid) { return DATA.items.filter(function (it) { return it.season === sid; }); }

  function emptyState() { return { schema: SCHEMA, days: {}, collected: [], pending: null }; }
  function emptyDay() { return { m: null, e: null, mc: null, ec: null, x: 0 }; }

  function validId(id) { return typeof id === "string" && !!byId[id]; }

  /** 驗證 / 清理 schema 2 的資料；格式不對時回傳 null */
  function normalizeState(s) {
    if (!s || typeof s !== "object" || typeof s.days !== "object" || !s.days || !Array.isArray(s.collected)) return null;
    if (s.schema !== SCHEMA) return null;
    var out = emptyState();
    var seen = {};
    s.collected.forEach(function (c) {
      if (c && validId(c.id) && !seen[c.id]) {
        seen[c.id] = 1;
        out.collected.push({ id: c.id, t: c.t || 0, d: c.d || null, s: (c.s === "m" || c.s === "e") ? c.s : null });
      }
    });
    Object.keys(s.days).forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
      var d = s.days[k] || {};
      out.days[k] = {
        m: d.m || null, e: d.e || null,
        mc: (validId(d.mc) && seen[d.mc]) ? d.mc : null,
        ec: (validId(d.ec) && seen[d.ec]) ? d.ec : null,
        x: d.x || 0
      };
    });
    if (Array.isArray(s.news)) {   // 只有真的有通知時才有這個鍵（舊資料的格式完全不變）
      var nw = [];
      s.news.forEach(function (sid) { if (typeof sid === "string" && season(sid) && nw.indexOf(sid) < 0) nw.push(sid); });
      if (nw.length) out.news = nw;
    }
    if (s.pending && validId(s.pending.id) && !seen[s.pending.id] && s.pending.n === out.collected.length) {
      out.pending = { id: s.pending.id, n: s.pending.n };
    }
    return out;
  }

  function collectedSet(state) {
    var set = {};
    state.collected.forEach(function (c) { set[c.id] = true; });
    return set;
  }
  function collectedIn(state, sid) {
    return state.collected.filter(function (c) { return byId[c.id] && byId[c.id].season === sid; });
  }

  /** 目前正在收集的季度（第一季集齊後，若第二季已開放則轉到第二季） */
  function currentSeasonId(state) {
    for (var i = 0; i < DATA.seasons.length; i++) {
      var s = DATA.seasons[i];
      if (!s.open) return null;
      var items = seasonItems(s.id);
      if (!items.length) return null;
      if (collectedIn(state, s.id).length < items.length) return s.id;
    }
    return null; // 全部集齊 / 下一季未開放
  }

  function isSeasonComplete(state, sid) {
    var items = seasonItems(sid);
    return items.length > 0 && collectedIn(state, sid).length >= items.length;
  }

  /** 這一季對她來說是否已經開放：data.js 的 open 為 true，而且上一季已經集齊（第一季一開始就開放） */
  function seasonUnlocked(state, sid) {
    for (var i = 0; i < DATA.seasons.length; i++) {
      var s = DATA.seasons[i];
      if (!s.open || !seasonItems(s.id).length) return false;
      if (s.id === sid) return true;
      if (!isSeasonComplete(state, s.id)) return false;
    }
    return false;
  }

  /**
   * 家長預覽：網址查詢必須正好是 uat=1（例如 ?uat=1）。
   * 沒有這個參數時為 false，加到主畫面的 App 不會誤入。
   * search 可以是 location.search、"?uat=1" 或完整網址。不讀、不寫收集進度。
   */
  function isUatMode(search) {
    var raw = String(search == null ? "" : search);
    try {
      var u = /^[a-z][a-z0-9+.-]*:/i.test(raw)
        ? new URL(raw)
        : new URL(raw.charAt(0) === "?" ? raw : ("?" + raw), "https://local.invalid/");
      return u.searchParams.get("uat") === "1";
    } catch (e) {
      return false;
    }
  }

  /** 畫冊能否打開這一季。預覽只放寬翻看；抽卡和贈卡仍用 seasonUnlocked，不會因此寫入收集紀錄。 */
  function albumSeasonOpen(state, sid, uat) {
    if (uat) return !!(season(sid) && seasonItems(sid).length);
    return seasonUnlocked(state, sid);
  }

  /**
   * 畫冊這一季要畫的卡片。revealed 才顯示圖和名稱。
   * 預覽模式全部 revealed，collected 仍是真正的收集紀錄。本函式不改 state。
   */
  function albumView(state, sid, uat) {
    var preview = !!uat;
    var open = albumSeasonOpen(state, sid, preview);
    var have = collectedSet(state);
    var items = (open ? seasonItems(sid) : []).map(function (it) {
      var got = !!have[it.id];
      return { id: it.id, type: it.type, collected: got, revealed: preview || got };
    });
    return { open: open, items: items };
  }

  /** 目前顯示進度的季度：正在收集的季度；全部集齊時為最後一個已開放的季度 */
  function displaySeasonId(state) {
    var sid = currentSeasonId(state);
    if (sid) return sid;
    var last = "s1";
    DATA.seasons.forEach(function (s) { if (seasonUnlocked(state, s.id)) last = s.id; });
    return last;
  }

  /**
   * 有 transform 的季度，在上一季集齊、這一季已開放時：把 transform.from（例如鬧鬧萌可）變成 transform.to（例如幸福萌可），
   * 直接送出（不需要刷牙、不佔早上 / 晚上的名額），並記下「還沒有顯示過」的通知（state.news）。已經有的話什麼也不做。
   * 沒有 transform 的季度不會贈卡、也不寫 news；下一季畫冊仍由 seasonUnlocked（上一季集齊）開放。
   * 回傳這次送出的 [{ season, item, from }]（沒有新的 → 空陣列）。會改動 state，呼叫後要保存。
   */
  function applyUnlocks(state, ts) {
    var out = [];
    DATA.seasons.forEach(function (s) {
      var to = s.transform && s.transform.to;
      if (!to || !byId[to] || !seasonUnlocked(state, s.id) || collectedSet(state)[to]) return;
      state.collected.push({ id: to, t: ts, d: dayKey(ts), s: null });
      state.pending = null;
      if (!state.news) state.news = [];
      if (state.news.indexOf(s.id) < 0) state.news.push(s.id);
      out.push({ season: s.id, item: byId[to], from: byId[s.transform.from] || null });
    });
    return out;
  }
  /** 還沒有顯示過的新一季通知（取出後要用 clearNews 移除） */
  function pendingNews(state) { return (state.news && state.news[0]) || null; }
  function clearNews(state, sid) {
    var nw = (state.news || []).filter(function (x) { return x !== sid; });
    if (nw.length) state.news = nw; else delete state.news;
  }

  function pick(arr, rng) { return arr[Math.floor(rng() * arr.length) % arr.length]; }

  /**
   * 第一季抽卡規則（每得到一張卡前進一步）：
   *  1) 第 1 張：愛心萌可；第 2 張：愛心公主
   *  2) 已收集某皇室萌可但未有它的公主 → 這張就是它的公主（正常情況＝上一張是皇室萌可）
   *  3) 否則從未收集（不含鬧鬧、不含公主）中平均抽；
   *     R = 未收集的皇室萌可數，S = 80 − 已收集（不含鬧鬧）數（即剩餘的非鬧鬧位置）；
   *     若 S ≤ 2R 必須抽皇室萌可（每位皇室萌可要佔 2 個位置：自己 + 公主）
   *  4) 其餘 80 張都收集完 → 鬧鬧萌可（第 81 張）
   */
  function drawNextS1(collectedIds, rng) {
    var S1 = season("s1");
    var have = {};
    collectedIds.forEach(function (id) { have[id] = true; });
    var items = seasonItems("s1");
    var finalId = S1.finalItem;
    var nonFinal = items.filter(function (it) { return it.id !== finalId; });
    var uncollectedNonFinal = nonFinal.filter(function (it) { return !have[it.id]; });

    if (!uncollectedNonFinal.length) return have[finalId] ? null : finalId;

    var s1Collected = collectedIds.filter(function (id) { return byId[id] && byId[id].season === "s1"; });
    var n = s1Collected.length + 1;
    if (S1.first && n <= S1.first.length && !have[S1.first[n - 1]]) return S1.first[n - 1];

    // 皇室萌可已收集但公主未收集 → 公主（從最近收集的開始找）
    for (var i = s1Collected.length - 1; i >= 0; i--) {
      var it = byId[s1Collected[i]];
      if (it.category === "royal" && it.princess && !have[it.princess]) return it.princess;
    }

    var royals = uncollectedNonFinal.filter(function (it) { return it.category === "royal"; });
    // 每位未收集的皇室萌可需要的位置數：自己 1 + 公主 1（若公主未收集）
    var need = 0;
    royals.forEach(function (r) { need += 1 + (r.princess && !have[r.princess] ? 1 : 0); });
    var S = uncollectedNonFinal.length; // = 80 − 已收集（不含鬧鬧）數
    var pool;
    if (royals.length > 0 && S <= need) pool = royals;
    else pool = uncollectedNonFinal.filter(function (it) { return it.type !== "princess"; });
    if (!pool.length) pool = uncollectedNonFinal; // 保險：不應發生
    return pick(pool, rng).id;
  }

  /**
   * 第二季抽卡（對齊第一季的皇室→公主，並保留妖妖最後）：
   *  1) first（s2-m-01 幸福萌可；通常由 applyUnlocks 直接送出）
   *  2) 皇室萌可已收集但公主未收集 → 公主（幸福 → 陽光公主）
   *  3) 其餘從未收集且非公主、非妖妖的卡（萌可 + 劇照）平均抽；
   *     神聖公主沒有單一皇室連結，不進普通池，留到只剩她時再出（妖妖前最後一張）
   *  4) finalItem 妖妖萌可（第 74 張）
   */
  function drawNextS2(collectedIds, rng) {
    var S2 = season("s2");
    var have = {};
    collectedIds.forEach(function (id) { have[id] = true; });
    var items = seasonItems("s2");
    var finalId = S2.finalItem;
    var nonFinal = items.filter(function (it) { return it.id !== finalId; });
    var uncollectedNonFinal = nonFinal.filter(function (it) { return !have[it.id]; });

    if (!uncollectedNonFinal.length) return have[finalId] ? null : finalId;

    var s2Collected = collectedIds.filter(function (id) { return byId[id] && byId[id].season === "s2"; });
    var n = s2Collected.length + 1;
    if (S2.first && n <= S2.first.length && !have[S2.first[n - 1]]) return S2.first[n - 1];

    // 皇室萌可已收集但公主未收集 → 公主（從最近收集的開始找）
    for (var i = s2Collected.length - 1; i >= 0; i--) {
      var it = byId[s2Collected[i]];
      if (it && it.category === "royal" && it.princess && !have[it.princess]) return it.princess;
    }

    // 普通池：不含公主（陽光已由上面送出；神聖留到最後）
    var pool = uncollectedNonFinal.filter(function (it) { return it.type !== "princess"; });
    if (!pool.length) return uncollectedNonFinal[0].id; // 只剩神聖公主
    return pick(pool, rng).id;
  }

  /**
   * 第三季抽卡（對齊第二季的皇室→公主、反派最後，並讓笑笑／信信／贊贊偏早）：
   *  1) first（s3-m-01 愛心萌可本季造型；解鎖時不贈送，第一次刷牙才抽出）
   *  2) 皇室萌可已收集但公主未收集 → 公主
   *     （鑽石←愛心、水晶←笑笑、藍寶石←信信、翡翠←贊贊）
   *  3) 不在 first 的皇室萌可尚未集齊時，只從她們和劇照裡抽（寶石萌可留到中段）。
   *     距離 earlyWindow 所剩格數 ≤ 2R（R = 未收集的早期皇室數，每位佔自己 + 公主）時必須抽皇室萌可；
   *     否則皇室與劇照約各半，所以她們偏早，劇照仍會穿插。
   *  4) 早期皇室都收集後：其餘寶石萌可與剩下的劇照平均抽
   *  5) finalItem 奉獻萌可（第 76 張）
   */
  function drawNextS3(collectedIds, rng) {
    var S3 = season("s3");
    var have = {};
    collectedIds.forEach(function (id) { have[id] = true; });
    var items = seasonItems("s3");
    var finalId = S3.finalItem;
    var nonFinal = items.filter(function (it) { return it.id !== finalId; });
    var uncollectedNonFinal = nonFinal.filter(function (it) { return !have[it.id]; });

    if (!uncollectedNonFinal.length) return have[finalId] ? null : finalId;

    var s3Collected = collectedIds.filter(function (id) { return byId[id] && byId[id].season === "s3"; });
    var n = s3Collected.length + 1;
    if (S3.first && n <= S3.first.length && !have[S3.first[n - 1]]) return S3.first[n - 1];

    for (var i = s3Collected.length - 1; i >= 0; i--) {
      var it = byId[s3Collected[i]];
      if (it && it.category === "royal" && it.princess && !have[it.princess]) return it.princess;
    }

    var firstSet = {};
    (S3.first || []).forEach(function (id) { firstSet[id] = 1; });
    var earlyLeft = uncollectedNonFinal.filter(function (it) {
      return it.category === "royal" && !firstSet[it.id];
    });
    if (earlyLeft.length) {
      var windowEnd = S3.earlyWindow || 24;
      var slotsLeft = windowEnd - s3Collected.length;
      var need = earlyLeft.length * 2;
      var stills = uncollectedNonFinal.filter(function (it) { return it.type === "still"; });
      if (slotsLeft <= need || !stills.length) return pick(earlyLeft, rng).id;
      var pool = stills.slice();
      var copies = Math.max(1, Math.round(stills.length / earlyLeft.length));
      earlyLeft.forEach(function (r) {
        for (var k = 0; k < copies; k++) pool.push(r);
      });
      return pick(pool, rng).id;
    }

    var rest = uncollectedNonFinal.filter(function (it) { return it.type !== "princess"; });
    if (!rest.length) return uncollectedNonFinal[0].id;
    return pick(rest, rng).id;
  }

  /**
   * 第四季抽卡（對齊第三季的早期窗口，但早期皇室只有好好／熱情／誠實）：
   *  1) first（s4-m-00 愛心萌可本季造型；解鎖時不贈送，第一次刷牙才抽出）
   *  2) 皇室萌可已收集但公主未收集 → 公主
   *     （花神←愛心、雪花←好好、太陽←熱情、彩雲←誠實、暮光←幸運）
   *     迷宮公主對應最終的奉獻萌可，不走這條，否則要等奉獻先出，迷宮就永遠抽不到。
   *  3) 好好／熱情／誠實尚未集齊時，只從她們和劇照裡抽（鑰匙萌可和幸運留到窗口之後）。
   *     距離 earlyWindow 所剩格數 ≤ 2R（R = 未收集的早期皇室數，每位佔自己 + 公主）時必須抽皇室萌可；
   *     否則皇室與劇照約各半，所以她們偏早，劇照仍會穿插。
   *  4) 早期皇室都收集後、尚未到 earlyWindow：只抽劇照，讓幸運和鑰匙萌可留在窗口之後。
   *  5) 窗口之後：鑰匙萌可、幸運萌可與剩下的劇照平均抽；抽到幸運後下一張是暮光公主。
   *  6) 迷宮公主留到只剩她（奉獻前最後一張）。
   *  7) finalItem 奉獻萌可（第 79 張）
   */
  function drawNextS4(collectedIds, rng) {
    var S4 = season("s4");
    var have = {};
    collectedIds.forEach(function (id) { have[id] = true; });
    var items = seasonItems("s4");
    var finalId = S4.finalItem;
    var finalItem = byId[finalId];
    var heldPrincess = finalItem && finalItem.princess;
    var nonFinal = items.filter(function (it) { return it.id !== finalId; });
    var uncollectedNonFinal = nonFinal.filter(function (it) { return !have[it.id]; });

    if (!uncollectedNonFinal.length) return have[finalId] ? null : finalId;

    var s4Collected = collectedIds.filter(function (id) { return byId[id] && byId[id].season === "s4"; });
    var n = s4Collected.length + 1;
    if (S4.first && n <= S4.first.length && !have[S4.first[n - 1]]) return S4.first[n - 1];

    for (var i = s4Collected.length - 1; i >= 0; i--) {
      var it = byId[s4Collected[i]];
      if (it && it.category === "royal" && it.princess && it.princess !== heldPrincess && !have[it.princess]) return it.princess;
    }

    // 早期皇室只有這三位。幸運（s4-m-04）和奉獻不在這裡，否則會被第三季那種「其餘皇室都算早期」拉進窗口。
    var EARLY = { "s4-m-01": 1, "s4-m-02": 1, "s4-m-03": 1 };
    var earlyLeft = uncollectedNonFinal.filter(function (it) { return EARLY[it.id]; });
    var windowEnd = S4.earlyWindow || 24;
    if (earlyLeft.length) {
      var slotsLeft = windowEnd - s4Collected.length;
      var need = earlyLeft.length * 2;
      var stills = uncollectedNonFinal.filter(function (it) { return it.type === "still"; });
      if (slotsLeft <= need || !stills.length) return pick(earlyLeft, rng).id;
      var pool = stills.slice();
      var copies = Math.max(1, Math.round(stills.length / earlyLeft.length));
      earlyLeft.forEach(function (r) {
        for (var k = 0; k < copies; k++) pool.push(r);
      });
      return pick(pool, rng).id;
    }

    if (s4Collected.length < windowEnd) {
      var stillsOnly = uncollectedNonFinal.filter(function (it) { return it.type === "still"; });
      if (stillsOnly.length) return pick(stillsOnly, rng).id;
    }

    var rest = uncollectedNonFinal.filter(function (it) { return it.type !== "princess"; });
    if (!rest.length) {
      var held = uncollectedNonFinal.filter(function (it) { return it.id === heldPrincess; });
      return (held[0] || uncollectedNonFinal[0]).id;
    }
    return pick(rest, rng).id;
  }

  /**
   * 第五季抽卡（早期窗口＋雙傳奇合體公主＋反派最後）：
   *  1) 若無未收集的非最終卡，回傳 finalItem 泡泡萌可（s5-m-06；已收集則回傳 null）
   *  2) first（s5-m-00 愛心萌可本季造型；解鎖時不贈送，第一次刷牙才抽出）
   *  3) 搭檔→公主緊接規則：
   *     - 單一皇室搭檔（愛心→甜心、綿綿→棉花糖、軟軟→果凍、閃閃→冰淇淋）：已收集該皇室且公主未收集 → 立即回傳公主
   *     - 雙傳奇搭檔：甜甜（s5-m-04）與酸酸（s5-m-05）兩者皆已收集，且夢幻彩虹公主（s5-p-05）未收集 → 立即回傳 s5-p-05
   *  4) 早期窗口（前 24 張）：綿綿／軟軟／閃閃與未收集劇照穿插抽出（沿用 drawNextS4 權重與保底），連同公主在窗口內出完；
   *     早期皇室集齊後若尚未滿 24 張，只抽劇照，將甜甜、酸酸與 15 隻甜心萌可留到窗口之後。
   *  5) 窗口之後：剩餘非最終、非公主卡（甜甜、酸酸、15 隻甜心萌可、剩餘劇照）平均隨機抽；
   *     一旦甜甜與酸酸兩位都齊，下一抽由規則 3 立即抽出夢幻彩虹公主；最後第 79 張必為泡泡萌可。
   */
  function drawNextS5(collectedIds, rng) {
    var S5 = season("s5");
    var have = {};
    collectedIds.forEach(function (id) { have[id] = true; });
    var items = seasonItems("s5");
    var finalId = S5.finalItem;
    var nonFinal = items.filter(function (it) { return it.id !== finalId; });
    var uncollectedNonFinal = nonFinal.filter(function (it) { return !have[it.id]; });

    if (!uncollectedNonFinal.length) return have[finalId] ? null : finalId;

    var s5Collected = collectedIds.filter(function (id) { return byId[id] && byId[id].season === "s5"; });
    var n = s5Collected.length + 1;
    if (S5.first && n <= S5.first.length && !have[S5.first[n - 1]]) return S5.first[n - 1];

    // 單一皇室搭檔→公主
    for (var i = s5Collected.length - 1; i >= 0; i--) {
      var it = byId[s5Collected[i]];
      if (it && it.category === "royal" && it.princess && !have[it.princess]) return it.princess;
    }
    // 雙傳奇搭檔（甜甜＋酸酸）→夢幻彩虹公主
    for (var j = 0; j < uncollectedNonFinal.length; j++) {
      var pr = uncollectedNonFinal[j];
      if (pr.type === "princess" && Array.isArray(pr.royals) && pr.royals.length &&
          pr.royals.every(function (rid) { return !!have[rid]; })) {
        return pr.id;
      }
    }

    var EARLY = { "s5-m-01": 1, "s5-m-02": 1, "s5-m-03": 1 };
    var earlyLeft = uncollectedNonFinal.filter(function (it) { return EARLY[it.id]; });
    var windowEnd = S5.earlyWindow || 24;
    if (earlyLeft.length) {
      var slotsLeft = windowEnd - s5Collected.length;
      var need = earlyLeft.length * 2;
      var stills = uncollectedNonFinal.filter(function (it) { return it.type === "still"; });
      if (slotsLeft <= need || !stills.length) return pick(earlyLeft, rng).id;
      var pool = stills.slice();
      var copies = Math.max(1, Math.round(stills.length / earlyLeft.length));
      earlyLeft.forEach(function (r) {
        for (var k = 0; k < copies; k++) pool.push(r);
      });
      return pick(pool, rng).id;
    }

    if (s5Collected.length < windowEnd) {
      var stillsOnly = uncollectedNonFinal.filter(function (it) { return it.type === "still"; });
      if (stillsOnly.length) return pick(stillsOnly, rng).id;
    }

    var rest = uncollectedNonFinal.filter(function (it) { return it.type !== "princess"; });
    if (!rest.length) return uncollectedNonFinal[0].id;
    return pick(rest, rng).id;
  }

  /**
   * 其他尚未實作特別規則的季度：first → 其餘平均抽 → finalItem 最後。
   */
  function drawNextGeneric(sid, collectedIds, rng) {
    var s = season(sid);
    var have = {};
    collectedIds.forEach(function (id) { have[id] = true; });
    var items = seasonItems(sid).filter(function (it) { return !have[it.id]; });
    if (!items.length) return null;
    if (s.first) for (var i = 0; i < s.first.length; i++) if (!have[s.first[i]]) return s.first[i];
    var rest = items.filter(function (it) { return it.id !== s.finalItem; });
    return rest.length ? pick(rest, rng).id : items[0].id;
  }

  function drawNext(state, rng) {
    var sid = currentSeasonId(state);
    if (!sid) return null;
    var ids = state.collected.map(function (c) { return c.id; });
    if (sid === "s1") return drawNextS1(ids, rng);
    if (sid === "s2") return drawNextS2(ids, rng);
    if (sid === "s3") return drawNextS3(ids, rng);
    if (sid === "s4") return drawNextS4(ids, rng);
    if (sid === "s5") return drawNextS5(ids, rng);
    return drawNextGeneric(sid, ids, rng);
  }

  function getDay(state, key) {
    if (!state.days[key]) state.days[key] = emptyDay();
    return state.days[key];
  }

  /** 已決定的下一張卡（仍然有效才回傳） */
  function validPending(state) {
    var p = state.pending;
    if (!p || !byId[p.id] || p.n !== state.collected.length || collectedSet(state)[p.id]) return null;
    return p.id;
  }
  /** 取得（必要時抽出並保存）下一張卡；中途停止的刷牙會沿用同一張 */
  function ensurePending(state, rng) {
    var id = validPending(state);
    if (id) return id;
    id = drawNext(state, rng || Math.random);
    state.pending = id ? { id: id, n: state.collected.length } : null;
    return id;
  }

  /**
   * 開始刷牙時呼叫：判斷這次刷牙會不會得到卡片，會的話決定是哪一張（保存在 state.pending）。
   * 回傳 { earn: true, id, slot, day } 或 { earn: false, reason: "outside" | "already" | "complete", slot, day }
   */
  function planBrush(state, startTs, rng) {
    var key = dayKey(startTs), slot = slotOf(startTs);
    if (!slot) return { earn: false, reason: "outside", slot: null, day: key };
    var day = state.days[key];
    if (day && day[SLOT_KEYS[slot].card]) return { earn: false, reason: "already", slot: slot, day: key };
    var id = ensurePending(state, rng);
    if (!id) return { earn: false, reason: "complete", slot: slot, day: key };
    return { earn: true, id: id, slot: slot, day: key };
  }

  /** 在 ts 開始的刷牙能否得到卡片（不改動 state、不抽卡） */
  function canEarn(state, ts) {
    var slot = slotOf(ts);
    if (!slot) return false;
    var day = state.days[dayKey(ts)];
    if (day && day[SLOT_KEYS[slot].card]) return false;
    return !!(validPending(state) || currentSeasonId(state));
  }

  /**
   * 預備倒數（10 秒，不計入 2 分鐘）：用「按下開始刷牙（倒數開始）」readyTs 和「真正開始計時」startTs
   * 之中對小朋友較有利的一個判斷時段和日子（不改動 state）：
   *   1) 能得到卡片的優先（兩個都可以時用倒數開始的時間）；
   *   2) 都不能得到卡片時，在刷牙時段內的優先（日曆仍會記錄這次刷牙）；
   *   3) 否則用倒數開始的時間。
   * 例：11:59:55 開始倒數 → 早上；16:59:55 開始倒數、17:00:05 開始刷 → 晚上；
   *     03:59:55 開始倒數而昨晚已得到卡片 → 04:00:05 開始刷，算今天早上。
   */
  function brushStartTs(state, readyTs, startTs) {
    if (startTs == null) startTs = readyTs;
    var c = [readyTs, startTs], i;
    for (i = 0; i < 2; i++) if (canEarn(state, c[i])) return c[i];
    for (i = 0; i < 2; i++) if (slotOf(c[i])) return c[i];
    return readyTs;
  }

  function collect(state, id, ts, key, s) {
    state.collected.push({ id: id, t: ts, d: key, s: s || null });
    state.pending = null;
  }

  /**
   * 記錄一次「完整完成 2 分鐘」的刷牙。startTs 用來判斷時段和日子。
   * 回傳 { kind, slot, day, item?, number?, seasonComplete? }
   *  kind: "capture" | "outside" | "again"（這個時段已得到卡片） | "all-done"（已集齊）
   */
  function recordBrush(state, startTs, endTs, rng) {
    rng = rng || Math.random;
    var key = dayKey(startTs);
    var slot = slotOf(startTs);
    var day = getDay(state, key);
    if (!slot) { day.x = (day.x || 0) + 1; return { kind: "outside", slot: null, day: key }; }
    var k = SLOT_KEYS[slot];
    if (!day[k.done]) day[k.done] = endTs;
    if (day[k.card]) return { kind: "again", slot: slot, day: key };
    var sidBefore = currentSeasonId(state);
    var id = ensurePending(state, rng);
    if (!id) return { kind: "all-done", slot: slot, day: key };
    collect(state, id, endTs, key, k.done);
    day[k.card] = id;
    var res = {
      kind: "capture", slot: slot, day: key, item: byId[id],
      number: collectedIn(state, byId[id].season).length,
      seasonComplete: isSeasonComplete(state, sidBefore) ? sidBefore : null
    };
    // 集齊一季 → 下一季開放。只有設了 transform 的季度才直接送出卡片（見 applyUnlocks）
    var un = applyUnlocks(state, endTs);
    res.unlock = un.length ? un[0] : null;
    return res;
  }

  /** 某天得到的卡片數（0–2） */
  function cardsOnDay(rec) { return rec ? (rec.mc ? 1 : 0) + (rec.ec ? 1 : 0) : 0; }

  /**
   * 把舊格式（schema 1：每天早晚都刷才有一張卡，劇照 id s1-still-01..10）轉成 schema 2。
   *  - 保留所有已收集的卡片（次序不變）和日曆紀錄；舊劇照 id 依 DATA.legacyIds 換成新 id；
   *    無法對應的舊劇照改發一張未收集的劇照（保持張數），並記在 notes。
   *  - 舊的 cap（晚上完成時捕捉）記為該天晚上時段的卡片（ec）。
   *  - 今天（nowTs 所屬的日子）若有已完成但沒有得到卡片的時段，補發該時段的卡片（按抽卡規則）。
   *  - 皇室萌可已收集但公主未收集 → 抽卡規則會令公主成為下一張。
   * 回傳 { state, granted: [ capture 結果 ], notes: [文字] }；格式不對時回傳 null。
   * 已是 schema 2 的資料只做 normalizeState。
   */
  function migrateState(raw, nowTs, rng) {
    rng = rng || Math.random;
    if (!raw || typeof raw !== "object") return null;
    if (raw.schema === SCHEMA) { var n2 = normalizeState(raw); return n2 ? { state: n2, granted: [], notes: [] } : null; }
    if (typeof raw.days !== "object" || !raw.days || !Array.isArray(raw.collected)) return null;
    var notes = [];
    var out = emptyState();
    var seen = {};
    var remap = {};           // 舊 id → 新 id（包括改發的劇照）
    var unmapped = [];
    raw.collected.forEach(function (c) {
      if (!c || typeof c.id !== "string") return;
      var id = c.id;
      if (!byId[id] && LEGACY[id] && byId[LEGACY[id]]) id = LEGACY[id];
      if (!byId[id]) {
        if (/^s1-still-/.test(c.id)) { unmapped.push(c); remap[c.id] = null; }
        else notes.push("略過未知的卡片 " + c.id);
        return;
      }
      if (seen[id]) return;
      seen[id] = 1; remap[c.id] = id;
      out.collected.push({ id: id, t: c.t || 0, d: c.d || null, s: null, _old: c.id });
    });
    // 無法對應的舊劇照：改發一張未收集的劇照（按集數次序第一張），保持張數
    unmapped.forEach(function (c) {
      var free = seasonItems("s1").filter(function (it) { return it.type === "still" && !seen[it.id]; })[0];
      if (!free) { notes.push("舊劇照 " + c.id + " 無法對應，也沒有可補發的劇照"); return; }
      seen[free.id] = 1; remap[c.id] = free.id;
      out.collected.push({ id: free.id, t: c.t || 0, d: c.d || null, s: null, _old: c.id });
      notes.push("舊劇照 " + c.id + " 無法對應，改發 " + free.id);
    });
    // 保持原本收集次序（改發的劇照放回舊劇照原本的位置）
    var order = raw.collected.map(function (c) { return c && c.id; });
    out.collected.sort(function (a, b) { return order.indexOf(a._old) - order.indexOf(b._old); });
    out.collected.forEach(function (c) { delete c._old; });

    var capDay = {};
    Object.keys(raw.days).forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
      var d = raw.days[k] || {};
      var cap = d.cap ? (remap[d.cap] !== undefined ? remap[d.cap] : (byId[d.cap] ? d.cap : null)) : null;
      if (cap && !seen[cap]) cap = null;
      out.days[k] = { m: d.m || null, e: d.e || null, mc: null, ec: cap || null, x: d.x || 0 };
      if (cap) capDay[cap] = k;
    });
    // 舊資料捕捉的卡都在晚上時段
    out.collected.forEach(function (c) { if (capDay[c.id] && capDay[c.id] === c.d) c.s = "e"; });

    // 今天已完成但沒有卡片的時段 → 補發
    var granted = [];
    var todayKey = dayKey(nowTs);
    var today = out.days[todayKey];
    if (today) {
      ["morning", "evening"].forEach(function (slot) {
        var k = SLOT_KEYS[slot];
        if (today[k.done] && !today[k.card]) {
          var sidBefore = currentSeasonId(out);
          var id = drawNext(out, rng);
          if (!id) return;
          collect(out, id, nowTs, todayKey, k.done);
          today[k.card] = id;
          granted.push({ kind: "capture", slot: slot, day: todayKey, item: byId[id], migrated: true,
            number: collectedIn(out, byId[id].season).length,
            seasonComplete: isSeasonComplete(out, sidBefore) ? sidBefore : null });
          notes.push("補發今天" + (slot === "morning" ? "早上" : "晚上") + "的卡片 " + id);
        }
      });
    }
    out.pending = null;
    return { state: out, granted: granted, notes: notes };
  }


  /**
   * Asia/Hong_Kong 的年月日與 24 小時制時刻（與裝置本地時區無關）。
   * ts 可省略（預設 Date.now()）。hour 為 0–23（午夜若被格式化成 24 會改成 0）。
   */
  function hkParts(ts) {
    var d = new Date(ts == null ? Date.now() : ts);
    var parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Hong_Kong",
      year: "numeric", month: "numeric", day: "numeric",
      hour: "numeric", minute: "numeric", hourCycle: "h23"
    }).formatToParts(d);
    var out = { year: 0, month: 0, day: 0, hour: 0, minute: 0 };
    for (var i = 0; i < parts.length; i++) {
      var t = parts[i].type;
      if (t === "year" || t === "month" || t === "day" || t === "hour" || t === "minute") out[t] = +parts[i].value;
    }
    if (out.hour === 24) out.hour = 0;
    return out;
  }

  /**
   * 是否為萬聖節期間（每年 10 月 28–31 日，含首尾）。
   * 以 Asia/Hong_Kong 日曆判斷（與裝置本地時區無關），year-agnostic。
   * ts 可省略（預設 Date.now()）。
   */
  function isHalloween(ts) {
    var p = hkParts(ts);
    return p.month === 10 && p.day >= 28 && p.day <= 31;
  }

  /**
   * 是否為聖誕期間（每年 12 月 12–27 日，含首尾）。
   * 以 Asia/Hong_Kong 日曆判斷（與裝置本地時區無關），year-agnostic。
   * ts 可省略（預設 Date.now()）。
   */
  function isChristmas(ts) {
    var p = hkParts(ts);
    return p.month === 12 && p.day >= 12 && p.day <= 27;
  }

  /**
   * 聖誕期間目前時段的曲目與封面。不在期間內、或排程找不到時回傳 null。
   * 早上 = 香港時間 00:00–11:59，晚上 = 12:00–23:59（跟刷牙時段的 04:00／17:00 無關）。
   * 曲目來自 data.js christmas.slots（預先排好，同一時刻重複呼叫結果不變）。
   * 回傳 { trackId, period, month, day, music, mascot }。
   */
  function christmasFor(ts) {
    if (!isChristmas(ts)) return null;
    var xm = DATA.christmas;
    if (!xm || !xm.tracks || !xm.slots) return null;
    var p = hkParts(ts);
    var period = p.hour < 12 ? "morning" : "evening";
    var trackId = null;
    for (var i = 0; i < xm.slots.length; i++) {
      var s = xm.slots[i];
      if (s.month === 12 && s.day === p.day && s.period === period) { trackId = s.track_id; break; }
    }
    var tr = trackId && xm.tracks[trackId];
    if (!tr || !tr.music || !tr.music.src) return null;
    return { trackId: trackId, period: period, month: p.month, day: p.day, music: tr.music, mascot: tr.mascot || null };
  }

  /**
   * 音樂：目前收集中的季度的歌；該季未有歌（或已集齊）時，用最近一個已開放而有歌的季度。
   * 優先順序：聖誕（HK 12/12–12/27）＞ 萬聖節（HK 10/28–10/31）＞ 當前／最新已開放且有音樂的季度。
   * - 若該季定義 music.tracks（多曲陣列）：按本地日子（04:00 分界）與早（04:00–15:59）／晚（16:00–03:59）時段
   *   依序輪播；同一時段內無論 kind 是 "home" 或 "op"／預設都回傳同一首。
   * - 否則沿用 music.op（刷牙）與 music.home（首頁純音樂；無 home 時改用 op）。
   * 第三個參數 ts 可選（省略則用現在）。
   * 回傳 { src, type, title, duration, season, kind, instrumental } 或 null（kind 為實際使用的曲目）。
   */
  function songFor(state, kind, ts) {
    var tNow = ts == null ? Date.now() : ts;
    if (isChristmas(tNow)) {
      var xmPick = christmasFor(tNow);
      var cm = xmPick && xmPick.music;
      if (cm && cm.src) {
        return { src: cm.src, type: cm.type || "", title: cm.title || "", duration: cm.duration || 0,
                 season: "christmas", kind: kind === "home" ? "home" : "op", instrumental: !!cm.instrumental };
      }
    }
    if (isHalloween(tNow)) {
      var hm = DATA.halloween && DATA.halloween.music;
      if (hm && hm.src) {
        return { src: hm.src, type: hm.type || "", title: hm.title || "", duration: hm.duration || 0,
                 season: "halloween", kind: kind === "home" ? "home" : "op", instrumental: !!hm.instrumental };
      }
    }
    var sid = currentSeasonId(state);
    var best = null;
    for (var i = 0; i < DATA.seasons.length; i++) {
      var s = DATA.seasons[i];
      if (!s.open) break;
      var m = s.music;
      if (m) {
        if (Array.isArray(m.tracks) && m.tracks.length) {
          var list = m.tracks.filter(function (x) { return x && x.src; });
          if (list.length) {
            var dk = dayKey(tNow).split("-");
            var dayNum = Math.floor(Date.UTC(+dk[0], +dk[1] - 1, +dk[2]) / 86400000);
            var h = new Date(tNow).getHours();
            var period = (h >= DAY_START_HOUR && h < 16) ? 0 : 1;
            var idx = ((dayNum * 2 + period) % list.length + list.length) % list.length;
            best = { season: s.id, kind: kind === "home" ? "home" : "op", t: list[idx] };
          }
        } else if (kind === "home" && m.home && m.home.src) {
          best = { season: s.id, kind: "home", t: m.home };
        } else if (m.op && m.op.src) {
          best = { season: s.id, kind: "op", t: m.op };
        }
      }
      if (s.id === sid) break;
    }
    if (!best) return null;
    var t = best.t;
    return { src: t.src, type: t.type || "", title: t.title || "", duration: t.duration || 0, season: best.season,
             kind: best.kind, instrumental: !!t.instrumental };
  }

  /**
   * 主頁吉祥物：聖誕（christmasFor）＞ 萬聖節（DATA.halloween.mascot）＞ 當前顯示季度的 mascot ＞ 預設愛心萌可。
   * 回傳 { src, alt }。
   */
  function mascotFor(state, ts) {
    var def = { src: "img/s1/01_aixin.jpg", alt: "愛心萌可" };
    var tNow = ts == null ? Date.now() : ts;
    if (isChristmas(tNow)) {
      var xmPick = christmasFor(tNow);
      if (xmPick && xmPick.mascot && xmPick.mascot.src) {
        return { src: xmPick.mascot.src, alt: xmPick.mascot.alt || def.alt };
      }
    }
    if (isHalloween(tNow)) {
      var hw = DATA.halloween;
      if (hw && hw.mascot && hw.mascot.src) {
        return { src: hw.mascot.src, alt: hw.mascot.alt || def.alt };
      }
    }
    var sid = displaySeasonId(state);
    var s = season(sid);
    if (s && s.mascot && s.mascot.src) {
      return { src: s.mascot.src, alt: s.mascot.alt || def.alt };
    }
    return def;
  }

  /**
   * 家長設定（localStorage 鍵 momoke-brush-settings，另存，不影響 schema 2 的進度資料）：
   *   { music: true | false }   刷牙音樂，預設開啟
   *   ready: false              關閉「預備時間」（開始刷牙前的 10 秒倒數）；預設開啟，開啟時不寫入這個鍵
   *   homeMusic: false          關閉「首頁音樂」（主頁循環播放主題曲）；預設開啟，開啟時不寫入這個鍵
   */
  function normalizeSettings(s) {
    var o = s && typeof s === "object" ? s : {};
    var out = { music: o.music !== false };
    if (o.ready === false) out.ready = false;
    if (o.homeMusic === false) out.homeMusic = false;
    return out;
  }

  // 劇照顯示文字。集數一律用 ep（「第 N 集」兩側留空）。
  // 畫冊格子只要集數。檢視、獲得卡片、刷牙輪播是兩行：第一行集數，第二行「〈官方集名〉」。
  // 集名只取 blurb「第N集〈標題〉」括號內的原文。解析不到就不猜集名（格子仍可顯示集數）。
  var STILL_BLURB_RE = /^第(\d+)集〈([^〉]+)〉$/;
  function stillGridCaption(item) {
    if (!item || item.type !== "still" || item.ep == null || item.ep === "") return "";
    return "第 " + item.ep + " 集";
  }
  function stillCaption(item) {
    if (!item || item.type !== "still") return "";
    var m = STILL_BLURB_RE.exec(item.blurb || "");
    if (!m) return "";
    return stillGridCaption(item) + "\n〈" + m[2] + "〉";
  }

  return {
    SCHEMA: SCHEMA, BRUSH_MS: BRUSH_MS, ZONE_MS: ZONE_MS, DAY_START_HOUR: DAY_START_HOUR,
    byId: byId, dayKey: dayKey, slotOf: slotOf, ymd: ymd, SLOT_KEYS: SLOT_KEYS,
    season: season, seasonItems: seasonItems, emptyState: emptyState, normalizeState: normalizeState,
    collectedSet: collectedSet, collectedIn: collectedIn, currentSeasonId: currentSeasonId,
    isSeasonComplete: isSeasonComplete, seasonUnlocked: seasonUnlocked, displaySeasonId: displaySeasonId,
    isUatMode: isUatMode, albumSeasonOpen: albumSeasonOpen, albumView: albumView,
    applyUnlocks: applyUnlocks, pendingNews: pendingNews, clearNews: clearNews, drawNextS1: drawNextS1, drawNextS2: drawNextS2, drawNextS3: drawNextS3, drawNextS4: drawNextS4, drawNextS5: drawNextS5, drawNext: drawNext,
    getDay: getDay, validPending: validPending, ensurePending: ensurePending, planBrush: planBrush,
    canEarn: canEarn, brushStartTs: brushStartTs,
    recordBrush: recordBrush, cardsOnDay: cardsOnDay, migrateState: migrateState,
    isHalloween: isHalloween, isChristmas: isChristmas, christmasFor: christmasFor,
    songFor: songFor, mascotFor: mascotFor, normalizeSettings: normalizeSettings,
    stillGridCaption: stillGridCaption, stillCaption: stillCaption
  };
});
