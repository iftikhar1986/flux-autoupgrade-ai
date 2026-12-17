const PDFDocument = require("pdfkit");
const path = require("path");
const font = path.join(
  path.dirname(require.resolve("@fontsource/noto-sans-arabic/package.json")),
  "files/noto-sans-arabic-arabic-400-normal.woff",
);
module.exports = function render(snapshot, number, locale) {
  const ar = locale === "ar";
  const rows = [
    ["Offer", "العرض", snapshot.id],
    ["Revision", "الإصدار", snapshot.revision],
    ["Vehicle price", "سعر السيارة", snapshot.price],
    ["Bonus", "المكافأة", snapshot.bonus],
    ["Discount", "الخصم", snapshot.discount],
    ["Outstanding settlement", "التسوية", snapshot.settlement],
    ["Fees", "الرسوم", snapshot.fees],
    ["Trade-in credit", "قيمة الاستبدال", snapshot.credit],
    ["Balance", "الرصيد", snapshot.balance],
    [
      "Valid until (UTC)",
      "تاريخ الانتهاء",
      new Date(snapshot.expiresAt).toISOString(),
    ],
    ["Terms reference", "مرجع الشروط", snapshot.terms.ref],
  ];
  return new Promise((resolve, reject) => {
    const pdf = new PDFDocument({ size: "A4", margin: 40 }),
      chunks = [];
    pdf.on("data", (c) => chunks.push(c));
    pdf.on("error", reject);
    pdf.on("end", () => resolve(Buffer.concat(chunks)));
    function label(en, arabic, y) {
      pdf
        .font(ar ? font : "Helvetica-Bold")
        .fontSize(12)
        .fillColor("#173956")
        .text(ar ? arabic : en, 42, y, {
          width: 510,
          align: ar ? "right" : "left",
          lineBreak: false,
        });
    }
    pdf
      .rect(0, 0, 596, 84)
      .fill("#113654")
      .font("Helvetica-Bold")
      .fillColor("white")
      .fontSize(18)
      .text("FLUX AutoUpgrade AI", 42, 25);
    pdf
      .font("Helvetica")
      .fontSize(10)
      .text("TRAINING ONLY     /     QAR     /     " + number, 42, 56);
    label(
      "Vehicle upgrade offer (training only)",
      "عرض ترقية السيارة للتدريب فقط",
      105,
    );
    rows.forEach(([en, arabic, v], i) => {
      const y = 161 + i * 49;
      pdf
        .moveTo(42, y - 10)
        .lineTo(552, y - 10)
        .strokeColor("#d8e4eb")
        .stroke();
      label(en, arabic, y);
      const val = String(v);
      pdf.font(/[\u0600-\u06ff]/.test(val) ? font : "Helvetica").fontSize(11);
      if (pdf.widthOfString(val) > 300)
        throw Error("Terms reference exceeds document width");
      pdf
        .fillColor("#124967")
        .text(val, ar ? 42 : 249, y + 3, {
          width: 302,
          align: ar ? "left" : "right",
          lineBreak: false,
        });
    });
    pdf.end();
  });
};
