import {
  buildKeyboard,
  buildReceipt,
  parseCallbackData,
} from "../src/services/telegram.js";
import type { OrderRecord } from "../src/types/index.js";

// ============================================================
// Oshxona guruhiga yuboriladigan chekni terminalda ko'rish
//   npm run telegram:preview
//
// Guruh hali ulanmagan bo'lsa ham, chek qanday ko'rinishini va
// qaysi tugmalar chiqishini oldindan tekshirish uchun.
// ============================================================

const demo: OrderRecord = {
  id: "898c73b3-d282-4479-981a-3f219b91ccc3",
  number: 42,
  status: "NEW",
  deliveryType: "DELIVERY",
  customerName: "Aziz <Test> & Co",
  customerPhone: "+998901234567",
  address: "Chilonzor tumani, 5-kvartal, 12-uy",
  comment: "19:00 ga yetkazilsin",
  itemsTotal: 233_000,
  bumpsTotal: 12_000,
  total: 245_000,
  tgUserId: "123456",
  tgUsername: "aziz_test",
  tgFirstName: "Aziz",
  tgLastName: null,
  kitchenChatId: null,
  kitchenMessageId: null,
  notifyState: "PENDING",
  notifyError: null,
  source: "telegram-mini-app",
  clientIp: null,
  createdAt: new Date("2026-12-01T13:45:00Z"),
  updatedAt: new Date("2026-12-01T13:50:00Z"),
  items: [
    {
      id: "1",
      kind: "PRODUCT",
      refId: "p1",
      title: "Crunch Duo combo",
      unitPrice: 99_000,
      qty: 2,
      lineTotal: 198_000,
      note: "achchiq bo'lmasin",
    },
    {
      id: "2",
      kind: "PRODUCT",
      refId: "p5",
      title: "FFS BOSS BURGER",
      unitPrice: 35_000,
      qty: 1,
      lineTotal: 35_000,
      note: null,
    },
    {
      id: "3",
      kind: "BUMP",
      refId: "bump-fries",
      title: "Qo'shimcha kartoshka fri",
      unitPrice: 12_000,
      qty: 1,
      lineTotal: 12_000,
      note: null,
    },
  ],
};

function show(label: string, order: OrderRecord): void {
  console.log(`\n================ ${label} ================`);
  console.log(buildReceipt(order));
  console.log("---------------- TUGMALAR ----------------");
  const keyboard = buildKeyboard(order);
  if (keyboard.inline_keyboard.length === 0) {
    console.log("  (tugma yo'q — yakuniy holat)");
  } else {
    for (const row of keyboard.inline_keyboard) {
      console.log(
        "  " + row.map((b) => `[ ${b.text} ]`).join(" ") +
          "   " + row.map((b) => b.callback_data).join(" , "),
      );
    }
  }
}

show("YANGI buyurtma (yetkazib berish)", demo);
show("TAYYORLANMOQDA", { ...demo, status: "COOKING" });
show("YETKAZILDI (yakuniy)", { ...demo, status: "DELIVERED" });
show("O'ZI OLIB KETADI, qo'shimchasiz", {
  ...demo,
  deliveryType: "PICKUP",
  address: null,
  comment: null,
  items: demo.items.slice(0, 1),
  itemsTotal: 198_000,
  bumpsTotal: 0,
  total: 198_000,
});

console.log("\n=========== callback_data tekshiruvi ===========");
const data = `o:${demo.id}:ON_THE_WAY`;
console.log(`  ${data}`);
console.log(`  uzunligi: ${Buffer.byteLength(data)} bayt (Telegram chegarasi: 64)`);
console.log(`  parse:            ${JSON.stringify(parseCallbackData(data))}`);
console.log(`  parse (buzuq):    ${JSON.stringify(parseCallbackData("x:1:NEW"))}`);
console.log(`  parse (yot status): ${JSON.stringify(parseCallbackData("o:abc:HACK"))}`);
