/**
 * Word recordings: one mp3 per card, made offline by `npm run vocab:audio`
 * (the app never calls a paid API). Card ids never change, so neither do the
 * file names. A word without a file falls back to the browser's own voice.
 */

export function wordAudioSrc(cardId: string): string {
  return `/audio/words/${cardId}.mp3`;
}

/**
 * Words whose plain reading would be wrong for the card. Words spelled alike
 * but read differently get the card's sense ("to" for a verb, "a" for a
 * noun), and symbols are spelled out. Keyed by card id.
 */
const SPOKEN: Record<string, string> = {
  c0274: "to close", // ปิด, not "close by"
  c0303: "to use", // ใช้, not "a use"
  c0585: "to present", // นำเสนอ, not "a present"
  c0835: "to elaborate", // อธิบายเพิ่มเติม, not the adjective
  c1280: "a permit", // ใบอนุญาต, not the verb
  c1303: "to delegate", // มอบหมายงาน, not "a delegate"
  c1556: "to increase", // เพิ่มขึ้น
  c1557: "to decrease", // ลดลง
  c1736: "to address", // จัดการแก้ไขปัญหา, not a postal address
  c1798: "to advocate", // สนับสนุน
  c1864: "to be content", // พึงพอใจ, not "the content"
  c2052: "to graduate", // จบการศึกษา, not "a graduate"
  c3576: "to produce", // ผลิต, not fresh produce
  c3595: "to refuse", // ปฏิเสธ, not refuse (rubbish)
  c4137: "to associate", // เชื่อมโยง, not "an associate"
  c4176: "to conduct", // ดำเนินการ
  c4186: "to convert", // เปลี่ยน, แปลง
  c4459: "tier", // น้ำตา: sounds like "tear" from the eye, not "tear" (rip)
  c4493: "a wound", // บาดแผล, not the past of "wind"
  c4596: "to live", // อาศัยอยู่, not "live music"
  c4646: "to read", // อ่าน, not the past tense
  c4760: "to lead", // นำ, not the metal
  c4927: "an excuse", // ข้ออ้าง, not "excuse me"
  c1546: "Q and A session",
  c2675: "A B testing",
  c2874: "I'm not entirely sure, but...",
  c2883: "I could be mistaken, but...",
};

/** What the voice reads: the word as a short sentence, so it ends falling. */
export function spokenText(card: { id: string; word: string }): string {
  const text = SPOKEN[card.id] ?? card.word;
  return /[.?!]$/.test(text) ? text : `${text}.`;
}

function group(card: { source: string; oxford: boolean }): number {
  return card.source === "user" ? 0 : card.oxford ? 1 : 2;
}

/** Recording order, so a run cut short by credits has the words that matter most. */
export function audioOrder<T extends { id: string; source: string; oxford: boolean }>(cards: readonly T[]): T[] {
  return [...cards].sort((a, b) => group(a) - group(b) || a.id.localeCompare(b.id, "en", { numeric: true }));
}
