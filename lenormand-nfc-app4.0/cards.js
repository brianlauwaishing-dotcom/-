/**
 * 雷諾曼 36 張牌集中管理資料表（單一資料來源）
 * - 前端（感應辨識、模擬工具、揭牌畫面）與後端（AI 解讀 API）皆讀取此檔案
 * - NFC 代碼格式沿用真機已驗證的 LEN-01～LEN-36（NDEF 純文字紀錄）
 * - 圖片上傳位置：/images/cards/len-01.jpg ～ /images/cards/len-36.jpg
 *   （尚未上傳圖片的牌會自動顯示含正確牌號與牌名的精緻佔位圖）
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LENORMAND_DECK = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const CARDS_LIST = [
    { number: '01', id: 'rider',      name: '騎士',     english: 'The Rider',       nfcCode: 'LEN-01', image: 'images/cards/len-01.jpg', keyword: '訊息・行動' },
    { number: '02', id: 'clover',     name: '四葉草',   english: 'The Clover',      nfcCode: 'LEN-02', image: 'images/cards/len-02.jpg', keyword: '幸運・契機' },
    { number: '03', id: 'ship',       name: '船',       english: 'The Ship',        nfcCode: 'LEN-03', image: 'images/cards/len-03.jpg', keyword: '遠行・拓展' },
    { number: '04', id: 'house',      name: '房子',     english: 'The House',       nfcCode: 'LEN-04', image: 'images/cards/len-04.jpg', keyword: '家庭・安定' },
    { number: '05', id: 'tree',       name: '樹',       english: 'The Tree',        nfcCode: 'LEN-05', image: 'images/cards/len-05.jpg', keyword: '健康・成長' },
    { number: '06', id: 'clouds',     name: '雲',       english: 'The Clouds',      nfcCode: 'LEN-06', image: 'images/cards/len-06.jpg', keyword: '困惑・迷霧' },
    { number: '07', id: 'snake',      name: '蛇',       english: 'The Snake',       nfcCode: 'LEN-07', image: 'images/cards/len-07.jpg', keyword: '迂迴・慾望' },
    { number: '08', id: 'coffin',     name: '棺材',     english: 'The Coffin',      nfcCode: 'LEN-08', image: 'images/cards/len-08.jpg', keyword: '結束・轉化' },
    { number: '09', id: 'bouquet',    name: '花束',     english: 'The Bouquet',     nfcCode: 'LEN-09', image: 'images/cards/len-09.jpg', keyword: '贈禮・愉悅' },
    { number: '10', id: 'scythe',     name: '鐮刀',     english: 'The Scythe',      nfcCode: 'LEN-10', image: 'images/cards/len-10.jpg', keyword: '決斷・切割' },
    { number: '11', id: 'whip',       name: '鞭子',     english: 'The Whip',        nfcCode: 'LEN-11', image: 'images/cards/len-11.jpg', keyword: '重複・爭執' },
    { number: '12', id: 'birds',      name: '鳥',       english: 'The Birds',       nfcCode: 'LEN-12', image: 'images/cards/len-12.jpg', keyword: '溝通・躁動' },
    { number: '13', id: 'child',      name: '小孩',     english: 'The Child',       nfcCode: 'LEN-13', image: 'images/cards/len-13.jpg', keyword: '開始・純真' },
    { number: '14', id: 'fox',        name: '狐狸',     english: 'The Fox',         nfcCode: 'LEN-14', image: 'images/cards/len-14.jpg', keyword: '機警・策略' },
    { number: '15', id: 'bear',       name: '熊',       english: 'The Bear',        nfcCode: 'LEN-15', image: 'images/cards/len-15.jpg', keyword: '力量・保護' },
    { number: '16', id: 'stars',      name: '星星',     english: 'The Stars',       nfcCode: 'LEN-16', image: 'images/cards/len-16.jpg', keyword: '希望・指引' },
    { number: '17', id: 'stork',      name: '鸛鳥',     english: 'The Stork',       nfcCode: 'LEN-17', image: 'images/cards/len-17.jpg', keyword: '改變・更新' },
    { number: '18', id: 'dog',        name: '狗',       english: 'The Dog',         nfcCode: 'LEN-18', image: 'images/cards/len-18.jpg', keyword: '忠誠・支持' },
    { number: '19', id: 'tower',      name: '高塔',     english: 'The Tower',       nfcCode: 'LEN-19', image: 'images/cards/len-19.jpg', keyword: '邊界・體制' },
    { number: '20', id: 'garden',     name: '花園',     english: 'The Garden',      nfcCode: 'LEN-20', image: 'images/cards/len-20.jpg', keyword: '社交・公開' },
    { number: '21', id: 'mountain',   name: '山',       english: 'The Mountain',    nfcCode: 'LEN-21', image: 'images/cards/len-21.jpg', keyword: '阻礙・挑戰' },
    { number: '22', id: 'crossroads', name: '十字路口', english: 'The Crossroads',  nfcCode: 'LEN-22', image: 'images/cards/len-22.jpg', keyword: '選擇・分岔' },
    { number: '23', id: 'mice',       name: '老鼠',     english: 'The Mice',        nfcCode: 'LEN-23', image: 'images/cards/len-23.jpg', keyword: '耗損・焦慮' },
    { number: '24', id: 'heart',      name: '愛心',     english: 'The Heart',       nfcCode: 'LEN-24', image: 'images/cards/len-24.jpg', keyword: '熱情・情感' },
    { number: '25', id: 'ring',       name: '戒指',     english: 'The Ring',        nfcCode: 'LEN-25', image: 'images/cards/len-25.jpg', keyword: '承諾・循環' },
    { number: '26', id: 'book',       name: '書',       english: 'The Book',        nfcCode: 'LEN-26', image: 'images/cards/len-26.jpg', keyword: '未知・知識' },
    { number: '27', id: 'letter',     name: '信件',     english: 'The Letter',      nfcCode: 'LEN-27', image: 'images/cards/len-27.jpg', keyword: '文書・通知' },
    { number: '28', id: 'man',        name: '紳士',     english: 'The Man',         nfcCode: 'LEN-28', image: 'images/cards/len-28.jpg', keyword: '男性・行動' },
    { number: '29', id: 'woman',      name: '淑女',     english: 'The Woman',       nfcCode: 'LEN-29', image: 'images/cards/len-29.jpg', keyword: '女性・感受' },
    { number: '30', id: 'lily',       name: '百合花',   english: 'The Lily',        nfcCode: 'LEN-30', image: 'images/cards/len-30.jpg', keyword: '成熟・平靜' },
    { number: '31', id: 'sun',        name: '太陽',     english: 'The Sun',         nfcCode: 'LEN-31', image: 'images/cards/len-31.jpg', keyword: '成功・明亮' },
    { number: '32', id: 'moon',       name: '月亮',     english: 'The Moon',        nfcCode: 'LEN-32', image: 'images/cards/len-32.jpg', keyword: '直覺・名聲' },
    { number: '33', id: 'key',        name: '鑰匙',     english: 'The Key',         nfcCode: 'LEN-33', image: 'images/cards/len-33.jpg', keyword: '突破・關鍵' },
    { number: '34', id: 'fish',       name: '魚',       english: 'The Fish',        nfcCode: 'LEN-34', image: 'images/cards/len-34.jpg', keyword: '豐盛・流動' },
    { number: '35', id: 'anchor',     name: '船錨',     english: 'The Anchor',      nfcCode: 'LEN-35', image: 'images/cards/len-35.jpg', keyword: '穩定・堅持' },
    { number: '36', id: 'cross',      name: '十字架',   english: 'The Cross',       nfcCode: 'LEN-36', image: 'images/cards/len-36.jpg', keyword: '責任・課題' },
  ];

  const CARDS_BY_ID = {};
  const NFC_CODE_TO_ID = {};

  for (const card of CARDS_LIST) {
    CARDS_BY_ID[card.id] = card;
    NFC_CODE_TO_ID[card.nfcCode.toUpperCase()] = card.id;
  }

  // 向下相容舊測試別名
  NFC_CODE_TO_ID.RIDER = 'rider';
  NFC_CODE_TO_ID.CLOVER = 'clover';
  NFC_CODE_TO_ID.SHIP = 'ship';

  function resolveCard(rawInput) {
    const cleaned = String(rawInput || '').trim();
    if (!cleaned) return null;
    const upper = cleaned.toUpperCase();
    if (NFC_CODE_TO_ID[upper]) {
      return CARDS_BY_ID[NFC_CODE_TO_ID[upper]] || null;
    }
    const lower = cleaned.toLowerCase();
    if (CARDS_BY_ID[lower]) {
      return CARDS_BY_ID[lower];
    }
    // 支援純數字 "1" / "01" / "36"
    if (/^\d{1,2}$/.test(cleaned)) {
      const padded = cleaned.padStart(2, '0');
      return CARDS_LIST.find((c) => c.number === padded) || null;
    }
    return null;
  }

  const CARD_BACK_IMAGE = 'images/card-back.jpg';

  return {
    CARDS_LIST,
    CARDS_BY_ID,
    NFC_CODE_TO_ID,
    CARD_BACK_IMAGE,
    resolveCard,
  };
});
