/* =========================================================
   年次・制度の更新は、まずこのファイルだけを編集してください。

   - SITE_CONFIG の値は、index.html 内の
     data-year / data-edition / data-updated を付けた要素へ自動反映されます。
   - TAX_RULES の値から、計算機の表示額と数式が自動生成されます。
   - 本文の説明文中にある制度の数値は、index.html 内の
     data-tax-note を付けた箇所を検索して更新してください。
   ========================================================= */

window.SITE_CONFIG = {
  year: "2026",
  edition: "2026年版",
  updatedLabel: "2026年12月",
  /* チェックリストの保存キー。項目の追加・並べ替え・削除をしたら
     末尾の版号（v1）を上げる。上げると旧データは引き継がれない。 */
  storageKey: "shukatsu-handbook.checklist.v1"
};

/* 相続・贈与の数値（単位: 万円）。税制改正があればここを書き換える。
   formula の {n} は法定相続人の人数に置き換わる。 */
window.TAX_RULES = {
  inheritance: {
    baseDeduction: 3000,
    perHeir: 600,
    formula: "3,000万円 ＋ 600万円 × {n}人"
  },
  lifeInsurance: {
    perHeir: 500,
    formula: "500万円 × {n}人"
  },
  annualGift: {
    exempt: 110,
    horizon: 10,
    formula: "110万円 × 10年"
  }
};
