// Generates the characters and the machines of the slides, in the same drawing style as the Prompt to market mascot.
// A human and the machine that replaces them share a colour and a prop: that is how the audience matches them.
// Usage: node assets/build.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const assetsDir = dirname(fileURLToPath(import.meta.url));

const C = {
  ink: "#1F2544",
  skin: "#F6C9A8",
  blush: "#F2A08E",
  paper: "#FFFFFF",
  paperLine: "#9AA3B5",
  mouth: "#7A2E2E",
  tongue: "#F07A86",
  gold: "#FFCB00",
  goldLight: "#FFE27A",
  blue: "#3643BA",
  blueDark: "#232C7A",
  blueLight: "#DDE2F2",
  cyan: "#5CC8F0",
  green: "#1F9D6E",
  purple: "#6B4FD8",
  pink: "#FF9DB0",
  red: "#FF4B3E",
  grey: "#B7C0CE",
  greyDark: "#56657F",
  cardboard: "#D9A66B",
};

const DOMAIN_COLORS = { offers: C.gold, contracts: C.blue, notifications: C.cyan, payment: C.green, sales: C.purple, fraud: C.red, neutral: C.grey };

// --- Props --------------------------------------------------------------------

const at = (x, y, angle, scale, shape) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${shape}</g>`;

const PROPS = {
  catalogue: `
    <rect x="-34" y="-42" width="68" height="84" rx="5" fill="${C.gold}" stroke-width="4.5"/>
    <path d="M-24 -42V42" fill="none" stroke-width="4"/>
    <circle cx="-6" cy="14" r="11" fill="none" stroke-width="4"/><circle cx="20" cy="14" r="11" fill="none" stroke-width="4"/>
    <path d="M-6 14L2 -6H16L20 14M2 -6L10 14H-6M-2 -14H6" fill="none" stroke-width="3.5"/>`,
  contract: `
    <rect x="-34" y="-44" width="68" height="88" rx="4" fill="${C.paper}" stroke-width="4.5"/>
    <path d="M-22 -28H22M-22 -14H22M-22 0H8" fill="none" stroke="${C.paperLine}" stroke-width="4"/>
    <path d="M-20 26Q-12 12 -6 24T8 22" fill="none" stroke="${C.blue}" stroke-width="4"/>
    <circle cx="20" cy="26" r="9" fill="${C.red}" stroke-width="3"/>`,
  envelope: `
    <rect x="-42" y="-28" width="84" height="56" rx="5" fill="${C.paper}" stroke-width="4.5"/>
    <path d="M-40 -25L0 6L40 -25" fill="none" stroke-width="4.5"/>
    <circle cx="0" cy="8" r="8" fill="${C.cyan}" stroke-width="3"/>`,
  banknote: `
    <rect x="-42" y="-24" width="84" height="48" rx="5" fill="#BFE8D6" stroke-width="4.5"/>
    <circle r="14" fill="${C.green}" stroke-width="3.5"/>
    <path d="M6 -6A8 8 0 1 0 6 6M-9 -2H2M-9 3H1" fill="none" stroke="${C.paper}" stroke-width="3"/>
    <path d="M-32 -14V14M32 -14V14" fill="none" stroke="${C.green}" stroke-width="3.5"/>`,
  box: `
    <rect x="-50" y="-38" width="100" height="76" rx="4" fill="${C.cardboard}"/>
    <path d="M-12 -38V-8L0 -16L12 -8V-38" fill="${C.goldLight}" stroke-width="4"/>
    <path d="M18 22H38M28 22V8" fill="none" stroke-width="4"/>`,
  calculator: `
    <rect x="-28" y="-40" width="56" height="80" rx="7" fill="${C.greyDark}" stroke-width="4.5"/>
    <rect x="-19" y="-31" width="38" height="17" rx="3" fill="#BFE8D6" stroke-width="3"/>
    ${[-4, 11, 26].map((y) => [-13, 0, 13].map((x) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${x === 13 ? C.gold : C.paper}" stroke="none"/>`).join("")).join("")}`,
  phone: `
    <rect x="-20" y="-38" width="40" height="76" rx="8" fill="${C.ink}"/>
    <rect x="-14" y="-29" width="28" height="54" rx="2" fill="${C.goldLight}" stroke="none"/>
    <path d="M-8 -18H8M-8 -8H8M-8 2H2" fill="none" stroke-width="3.5"/>`,
  rolledPlan: `
    <rect x="-13" y="-72" width="26" height="140" rx="6" fill="${C.blueLight}"/>
    <ellipse cx="0" cy="-72" rx="13" ry="6" fill="${C.paper}" stroke-width="4"/>
    <path d="M-13 -8H13M-13 6H13" fill="none" stroke="${C.red}" stroke-width="5"/>`,
  openPlan: `
    <rect x="-92" y="-52" width="184" height="104" rx="5" fill="${C.blue}"/>
    <g fill="none" stroke="${C.paper}" stroke-width="4"><path d="M-74 -36H74V36H-74ZM-30 -36V8M-30 36V24M-30 0H20M20 -36V0M20 14V36"/></g>`,
  priceTag: `
    <path d="M-34 -10L-8 -36H30Q36 -36 36 -30V8L10 34Q4 40 -2 34L-34 2Q-40 -4 -34 -10Z" fill="${C.goldLight}" stroke-width="4.5"/>
    <circle cx="22" cy="-22" r="6" fill="${C.paper}" stroke-width="3.5"/>
    <path d="M-14 -4L6 16M-2 -14L16 4" fill="none" stroke-width="4"/>`,
  wrench: `
    <path d="M-9 -12V48Q0 60 9 48V-12A26 26 0 0 0 17 -56V-34L0 -25L-17 -34V-56A26 26 0 0 0 -9 -12Z" fill="${C.grey}" stroke-width="4.5"/>`,
  magnifier: `
    <path d="M12 12L36 36" fill="none" stroke-width="13"/>
    <circle cx="-6" cy="-6" r="26" fill="${C.paper}" stroke-width="7"/>
    <path d="M-6 -20V-4M-6 6V7" fill="none" stroke="${C.red}" stroke-width="7"/>`,
};

// --- Faces, shared by the characters and the machines ---------------------------

const EYE_Y = 8;

const browPath = (style, x, isLeftEye) => {
  const y = EYE_Y;
  const w = 14;
  switch (style) {
    case "raised":
      return `M${x - w} ${y - 30}Q${x} ${y - 40} ${x + w} ${y - 32}`;
    case "worried":
      return isLeftEye ? `M${x - w} ${y - 26}Q${x} ${y - 28} ${x + w} ${y - 36}` : `M${x - w} ${y - 36}Q${x} ${y - 28} ${x + w} ${y - 26}`;
    case "stern":
      return isLeftEye ? `M${x - w} ${y - 34}L${x + w} ${y - 23}` : `M${x - w} ${y - 23}L${x + w} ${y - 34}`;
    default:
      return `M${x - w} ${y - 27}Q${x} ${y - 37} ${x + w} ${y - 27}`;
  }
};

const eye = (x, [lookX, lookY]) =>
  `<ellipse cx="${x}" cy="${EYE_Y}" rx="15" ry="17" fill="${C.paper}" stroke-width="4"/>` +
  `<circle cx="${x + lookX}" cy="${EYE_Y + lookY}" r="7" fill="${C.ink}" stroke="none"/>` +
  `<circle cx="${x + lookX - 2.5}" cy="${EYE_Y + lookY - 2.5}" r="2.4" fill="${C.paper}" stroke="none"/>`;

const MOUTHS = {
  smile: `<path d="M-18 42Q0 60 18 42" fill="none"/>`,
  talk: `<path d="M-13 41Q0 38 13 41Q11 60 0 60Q-11 60 -13 41Z" fill="${C.mouth}" stroke-width="4"/>`,
  grin:
    `<path d="M-24 40H24Q22 66 0 66Q-22 66 -24 40Z" fill="${C.mouth}"/>` +
    `<path d="M-20 42H20L19 49H-19Z" fill="${C.paper}" stroke="none"/>` +
    `<path d="M-12 60Q0 52 12 60Q0 65 -12 60Z" fill="${C.tongue}" stroke="none"/>`,
  pensive: `<path d="M-9 48Q2 45 10 49" fill="none"/>`,
  awkward: `<path d="M-15 48Q-4 52 4 46Q10 42 15 44" fill="none"/>`,
  flat: `<path d="M-15 48H15" fill="none"/>`,
  scream: `<ellipse cx="0" cy="51" rx="15" ry="13" fill="${C.mouth}" stroke-width="4"/>`,
};

const FACES = {
  happy: { brows: "happy", look: [0, 0], mouth: "smile" },
  delighted: { brows: "happy", look: [0, 0], mouth: "grin" },
  talking: { brows: "raised", look: [3, 0], mouth: "talk" },
  pensive: { brows: "raised", look: [-6, -7], mouth: "pensive" },
  worried: { brows: "worried", look: [0, 3], mouth: "awkward" },
  refusing: { brows: "stern", look: [0, 2], mouth: "flat" },
  panicked: { brows: "worried", look: [3, -6], mouth: "scream" },
  focused: { brows: "raised", look: [0, 7], mouth: "smile" },
};

const drawFace = ({ brows, look, mouth }) =>
  `<path d="${browPath(brows, -30, true)}${browPath(brows, 30, false)}" fill="none" stroke-width="6"/>` +
  eye(-30, look) + eye(30, look) + MOUTHS[mouth];

const sweatDrop = (x, y) =>
  `<path d="M${x} ${y - 16}C${x + 6} ${y - 6} ${x + 10} ${y} ${x + 10} ${y + 6}A10 10 0 0 1 ${x - 10} ${y + 6}C${x - 10} ${y} ${x - 6} ${y - 6} ${x} ${y - 16}Z" fill="${C.cyan}" stroke-width="4"/>`;

const questionMark = (x, y) =>
  `<path d="M${x - 14} ${y - 14}Q${x - 14} ${y - 34} ${x + 3} ${y - 34}Q${x + 19} ${y - 34} ${x + 19} ${y - 18}Q${x + 19} ${y - 6} ${x + 5} ${y}Q${x} ${y + 3} ${x} ${y + 13}" fill="none" stroke-width="8"/>` +
  `<circle cx="${x}" cy="${y + 29}" r="5" fill="${C.ink}" stroke="none"/>`;

const sparkle = (x, y, s) =>
  `<path d="M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z" fill="${C.gold}" stroke-width="3"/>`;

const thoughtDots = [[-92, 80, 6], [-112, 56, 9], [-138, 24, 13]]
  .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.paper}" stroke-width="4"/>`)
  .join("");

// --- Characters -----------------------------------------------------------------

const HAIR_TOPS = {
  spiky: "M-82 4C-90 -36 -76 -60 -54 -72L-62 -98L-32 -82L-28 -110L-6 -86L8 -114L22 -86L44 -106L46 -78L70 -90L62 -64C80 -50 88 -26 82 4C76 -16 62 -32 42 -38C22 -28 -6 -30 -26 -38C-48 -32 -70 -18 -82 4Z",
  sidePart: "M-83 6C-96 -52 -60 -96 6 -92C70 -92 96 -48 83 6C80 -14 72 -30 58 -38C24 -28 -16 -34 -40 -52C-50 -34 -74 -20 -83 6Z",
  underHat: "M-82 4C-86 -16 -88 -28 -94 -40L-78 -42C-74 -54 -66 -60 -56 -62L56 -62C66 -60 74 -54 78 -42L94 -40C88 -28 86 -16 82 4C76 -16 62 -32 42 -38C22 -28 -6 -30 -26 -38C-48 -32 -70 -18 -82 4Z",
  sidesOnly: "M-82 8C-94 -14 -88 -34 -72 -42C-72 -24 -74 -8 -82 8ZM82 8C94 -14 88 -34 72 -42C72 -24 74 -8 82 8Z",
};

const hairBehindHead = (style, hair) => {
  switch (style) {
    case "bob":
      return `<path d="M-74 -50C-106 -14 -108 40 -92 78L-50 78L-50 -30ZM74 -50C106 -14 108 40 92 78L50 78L50 -30Z" fill="${hair}"/>`;
    case "ponytail":
      return `<path d="M-56 -54C-112 -64 -134 -2 -120 60C-114 88 -100 106 -90 100C-106 66 -104 16 -66 -10Z" fill="${hair}"/><circle cx="-74" cy="-46" r="8" fill="${C.red}" stroke-width="4"/>`;
    case "curls":
      return [[-88, -6], [-86, -40], [-62, -70], [-30, -88], [6, -92], [42, -84], [72, -62], [88, -34], [90, 0]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="23" fill="${hair}"/>`).join("");
    default:
      return "";
  }
};

const HEADWEAR = {
  hardHat: `
    <path d="M-70 -50C-74 -124 74 -124 70 -50Z" fill="${C.gold}"/>
    <path d="M-15 -103Q0 -110 15 -103V-54H-15Z" fill="${C.goldLight}" stroke-width="4"/>
    <path d="M-92 -44Q0 -72 92 -44Q95 -33 82 -34Q0 -56 -82 -34Q-95 -33 -92 -44Z" fill="${C.gold}"/>`,
  headband: `<path d="M-80 -28Q0 -62 80 -28L76 -46Q0 -82 -76 -46Z" fill="${C.red}"/>`,
  postCap: `
    <path d="M-62 -58C-64 -114 64 -114 62 -58Z" fill="${C.blueDark}"/>
    <path d="M-68 -62Q0 -80 68 -62Q76 -46 54 -44Q0 -56 -54 -44Q-76 -46 -68 -62Z" fill="${C.ink}"/>
    <circle cx="0" cy="-84" r="9" fill="${C.gold}" stroke-width="3.5"/>`,
};

const glasses = `
  <circle cx="-30" cy="9" r="22" fill="none"/><circle cx="30" cy="9" r="22" fill="none"/>
  <path d="M-8 6Q0 0 8 6M-52 6L-77 2M52 6L77 2" fill="none"/>`;
const moustache = (hair) => `<path d="M0 32Q-16 24 -32 38Q-14 48 0 39Q14 48 32 38Q16 24 0 32Z" fill="${hair}" stroke-width="4"/>`;
const lashes = `<path d="M-42 -5l-8 -6M-36 -8l-5 -8M42 -5l8 -6M36 -8l5 -8" fill="none" stroke-width="4"/>`;

const drawHead = (look, face, tilt) => {
  const hairTop = { bob: "sidePart", ponytail: "sidePart", curls: "underHat" }[look.hairStyle] ?? look.hairStyle;
  return `<g transform="translate(0 144) rotate(${tilt})">
    ${hairBehindHead(look.hairStyle, look.hair)}
    <circle cx="-78" cy="6" r="15" fill="${look.skin}"/><circle cx="78" cy="6" r="15" fill="${look.skin}"/>
    <ellipse rx="80" ry="74" fill="${look.skin}"/>
    <path d="${HAIR_TOPS[hairTop]}" fill="${look.hair}"/>
    <ellipse cx="-54" cy="36" rx="11" ry="7" fill="${C.blush}" opacity=".6" stroke="none"/><ellipse cx="54" cy="36" rx="11" ry="7" fill="${C.blush}" opacity=".6" stroke="none"/>
    ${drawFace(face)}
    <path d="M-3 18Q-10 28 2 30" fill="none" stroke-width="4"/>
    ${look.hasMoustache ? moustache(look.hair) : ""}${look.hasLashes ? lashes : ""}${look.hasGlasses ? glasses : ""}
    ${HEADWEAR[look.headwear] ?? ""}
  </g>`;
};

const LEFT_ARMS = {
  down: { control: [-84, 300], end: [-90, 350], hand: [-92, 360] },
  holdsBoth: { control: [-88, 324], end: [-32, 320], hand: [-36, 324] },
  holdsBox: { control: [-100, 318], end: [-54, 338], hand: [-52, 340] },
  holdsWide: { control: [-106, 286], end: [-92, 318], hand: [-92, 320] },
  acrossBelly: { control: [-72, 326], end: [18, 300], hand: [26, 300] },
  thumbsUp: { control: [-108, 296], end: [-100, 244], thumbUp: [-100, 236] },
  hangs: { control: [-128, 214], end: [-116, 96], hand: [-116, 86] },
};
const RIGHT_ARMS = {
  down: { control: [96, 300], end: [102, 350], hand: [104, 360] },
  holdsBoth: { control: [88, 324], end: [32, 320], hand: [36, 324] },
  holdsBox: { control: [100, 318], end: [54, 338], hand: [52, 340] },
  holdsWide: { control: [106, 286], end: [92, 318], hand: [92, 320] },
  forward: { control: [104, 316], end: [100, 292], hand: [102, 288] },
  waves: { control: [128, 250], end: [122, 182], openHand: [122, 164], isWaving: true },
  // An open hand, not a raised index: a single finger on a round fist reads as a middle finger.
  explains: { control: [122, 276], end: [118, 216], openHand: [120, 204] },
  underChin: { control: [116, 300], end: [40, 228], hand: [34, 216], isOverHead: true },
  thumbsUp: { control: [108, 296], end: [100, 244], thumbUp: [100, 236] },
  hangs: { control: [136, 170], end: [116, 28], hand: [116, 18] },
};

const drawArm = ([shoulderX, shoulderY], { control: [cx, cy], end: [ex, ey] }, look) => {
  const arm = `M${shoulderX} ${shoulderY}Q${cx} ${cy} ${ex} ${ey}`;
  if (look.hasLongSleeves) {
    return `<path d="${arm}" fill="none" stroke="${C.ink}" stroke-width="36"/><path d="${arm}" fill="none" stroke="${look.shirt}" stroke-width="27"/>`;
  }
  const cuffRatio = 34 / Math.hypot(cx - shoulderX, cy - shoulderY);
  const sleeve = `M${shoulderX} ${shoulderY}L${(shoulderX + (cx - shoulderX) * cuffRatio).toFixed(1)} ${(shoulderY + (cy - shoulderY) * cuffRatio).toFixed(1)}`;
  return (
    `<path d="${arm}" fill="none" stroke="${C.ink}" stroke-width="27"/><path d="${arm}" fill="none" stroke="${look.skin}" stroke-width="17"/>` +
    `<path d="${sleeve}" fill="none" stroke="${C.ink}" stroke-width="38"/><path d="${sleeve}" fill="none" stroke="${look.shirt}" stroke-width="29"/>`
  );
};

const finger = (x, y, height, angle, skin) =>
  `<rect x="${x - 5}" y="${y - height}" width="10" height="${height - 6}" rx="5" fill="${skin}" transform="rotate(${angle} ${x} ${y})"/>`;

const drawHand = ({ hand, thumbUp, openHand, isWaving }, { skin }) => {
  if (thumbUp) {
    const [x, y] = thumbUp;
    return (
      `<rect x="${x - 7}" y="${y - 30}" width="14" height="26" rx="7" fill="${skin}"/><rect x="${x - 16}" y="${y - 10}" width="32" height="28" rx="11" fill="${skin}"/>` +
      `<path d="M${x - 9} ${y}H${x + 9}M${x - 9} ${y + 8}H${x + 9}" fill="none" stroke-width="3"/>`
    );
  }
  if (!openHand) return `<circle cx="${hand[0]}" cy="${hand[1]}" r="14" fill="${skin}"/>`;
  const [x, y] = openHand;
  const fingers = [-36, -12, 12, 36].map((angle) => finger(x, y, 38, angle, skin)).join("");
  const thumb = finger(x, y, 30, -108, skin);
  const palm = `<circle cx="${x}" cy="${y}" r="17" fill="${skin}"/>`;
  const motion = `<path d="M${x + 30} ${y - 30}Q${x + 38} ${y - 12} ${x + 30} ${y + 6}M${x + 42} ${y - 38}Q${x + 52} ${y - 12} ${x + 42} ${y + 14}" fill="none" stroke-width="4"/>`;
  return isWaving ? fingers + thumb + palm + motion : `<g transform="rotate(18 ${x} ${y})">${fingers}${thumb}${palm}</g>`;
};

// What is worn over the shirt.
const GARMENTS = {
  blazer: (look) => `
    <path d="M-20 226L0 296L20 226Z" fill="${C.paper}" stroke-width="4"/>
    <path d="M-20 226L-30 258L0 300L30 258L20 226M0 300V360" fill="none" stroke-width="4"/>
    <circle cx="10" cy="322" r="3.5" fill="${C.ink}" stroke="none"/>`,
  suitAndTie: () => `
    <path d="M-20 226L0 296L20 226Z" fill="${C.paper}" stroke-width="4"/>
    <path d="M-7 236H7L4 248L8 282L0 294L-8 282L-4 248Z" fill="${C.ink}" stroke-width="3"/>
    <path d="M-20 226L-30 258L0 300L30 258L20 226M0 300V360" fill="none" stroke-width="4"/>
    <circle cx="10" cy="322" r="3.5" fill="${C.ink}" stroke="none"/>`,
  vest: () => `
    <path d="M-54 234L-22 226L-12 362L-62 362ZM54 234L22 226L12 362L62 362Z" fill="${C.blue}"/>
    <rect x="24" y="270" width="24" height="14" rx="3" fill="${C.paper}" stroke-width="3"/>`,
  safetyVest: () => `
    <path d="M-54 234L-22 226L-12 362L-62 362ZM54 234L22 226L12 362L62 362Z" fill="${C.gold}"/>
    <path d="M-59 318L-14 318M59 318L14 318" fill="none" stroke="${C.paper}" stroke-width="9"/>`,
  runningBib: () => `
    <rect x="-26" y="270" width="52" height="40" rx="4" fill="${C.paper}" stroke-width="4"/>
    <path d="M-12 282V299M2 282H12L4 299" fill="none" stroke-width="4.5"/>`,
};

const standingLegs = (look) => `
  <ellipse cx="0" cy="466" rx="78" ry="9" fill="${C.ink}" opacity=".12" stroke="none"/>
  <path d="M-50 356L50 356L54 446L12 446L0 392L-12 446L-54 446Z" fill="${look.pants}"/>
  <path d="M-58 444L-10 444L-8 458Q-8 466 -16 466L-62 466Q-72 466 -68 456Z" fill="${look.shoe}"/>
  <path d="M58 444L10 444L8 458Q8 466 16 466L62 466Q72 466 68 456Z" fill="${look.shoe}"/>`;

const kickingLegs = (look) => {
  const shoe = `<path d="M-24 -4L24 -4L26 10Q26 18 18 18L-28 18Q-38 18 -34 8Z" fill="${look.shoe}"/>`;
  return `
  <path d="M-50 354L50 354L66 428L24 438L2 392L-58 448L-90 418Z" fill="${look.pants}"/>
  ${at(-76, 436, 44, 1, shoe)}${at(46, 436, -14, 1, shoe)}`;
};

const drawCharacter = ({ look, left, right, face, tilt = 0, props = "", extras = "", drawLegs = standingLegs }) => {
  const leftArm = LEFT_ARMS[left];
  const rightArm = RIGHT_ARMS[right];
  const rightHand = drawHand(rightArm, look);
  return `<g transform="translate(215 0)" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${drawLegs(look)}
  <rect x="-14" y="204" width="28" height="34" fill="${look.skin}"/>
  <path d="M-52 232C-20 222 20 222 52 232L62 362L-62 362Z" fill="${look.shirt}"/>
  <path d="M-16 228Q0 246 16 228Z" fill="${look.skin}" stroke-width="4"/>
  ${GARMENTS[look.garment]?.(look) ?? ""}
  ${drawArm([-48, 252], leftArm, look)}${drawArm([48, 252], rightArm, look)}
  ${props}
  ${drawHand(leftArm, look)}${rightArm.isOverHead ? "" : rightHand}
  ${drawHead(look, FACES[face], tilt)}
  ${rightArm.isOverHead ? rightHand : ""}${extras}
</g>`;
};

const LOOKS = {
  architect: { skin: C.skin, hair: "#3A2622", hairStyle: "underHat", headwear: "hardHat", shirt: C.blue, pants: C.blueDark, shoe: C.paper },
  ceo: { skin: "#F4D6BC", hair: "#8A8FA3", hairStyle: "bob", shirt: C.ink, pants: C.ink, shoe: C.red, garment: "blazer", hasLongSleeves: true, hasLashes: true },
  customer: { skin: "#E9B48C", hair: "#B8502A", hairStyle: "spiky", headwear: "headband", shirt: C.pink, pants: C.greyDark, shoe: C.red, garment: "runningBib" },
  offers: { skin: "#9A6446", hair: "#24160F", hairStyle: "curls", shirt: C.gold, pants: C.greyDark, shoe: C.paper },
  contracts: { skin: C.skin, hair: "#5A3A22", hairStyle: "sidePart", shirt: C.blue, pants: C.greyDark, shoe: C.paper, hasGlasses: true },
  notifications: { skin: "#F4D6BC", hair: "#C98A3A", hairStyle: "underHat", headwear: "postCap", shirt: C.cyan, pants: C.blueDark, shoe: C.ink },
  payment: { skin: "#E0A67C", hair: "#24160F", hairStyle: "sidesOnly", shirt: C.green, pants: C.greyDark, shoe: C.paper, hasMoustache: true },
  seller: { skin: "#E9B48C", hair: "#5A2E1C", hairStyle: "ponytail", shirt: C.paper, pants: C.blueDark, shoe: C.gold, garment: "vest", hasLashes: true },
  sellerCurls: { skin: "#9A6446", hair: "#24160F", hairStyle: "curls", shirt: C.paper, pants: C.blueDark, shoe: C.cyan, garment: "vest" },
  sellerBlond: { skin: "#F4D6BC", hair: "#E2B24E", hairStyle: "sidePart", shirt: C.paper, pants: C.blueDark, shoe: C.red, garment: "vest" },
  stockist: { skin: C.skin, hair: "#B8502A", hairStyle: "sidePart", shirt: C.greyDark, pants: C.blueDark, shoe: C.cardboard, garment: "safetyVest" },
  accountant: { skin: "#F4D6BC", hair: "#3A2622", hairStyle: "bob", shirt: C.purple, pants: C.ink, shoe: C.ink, hasGlasses: true, hasLashes: true },
  maintainer: { skin: "#E9B48C", hair: "#24160F", hairStyle: "spiky", shirt: C.goldLight, pants: C.blueDark, shoe: C.paper },
  conway: { skin: "#F4D6BC", hair: "#2B211E", hairStyle: "sidePart", shirt: C.grey, pants: C.greyDark, shoe: C.ink, garment: "suitAndTie", hasLongSleeves: true },
};

const rolledPlanUnderArm = at(-98, 334, -14, 1, PROPS.rolledPlan);
const CHARACTERS = {
  "architect-hello": { look: LOOKS.architect, left: "down", right: "waves", face: "happy", tilt: 6, props: rolledPlanUnderArm },
  "architect-explain": { look: LOOKS.architect, left: "down", right: "explains", face: "talking", tilt: 4, props: rolledPlanUnderArm },
  "architect-pensive": { look: LOOKS.architect, left: "acrossBelly", right: "underChin", face: "pensive", tilt: -6, extras: thoughtDots },
  "architect-worried": { look: LOOKS.architect, left: "down", right: "down", face: "worried", tilt: -6, props: rolledPlanUnderArm, extras: sweatDrop(98, 108) },
  "architect-plan": { look: LOOKS.architect, left: "holdsWide", right: "holdsWide", face: "delighted", props: at(0, 306, -2, 1, PROPS.openPlan), extras: sparkle(-142, 216, 13) + sparkle(138, 196, 16) + sparkle(152, 240, 9) },
  "architect-bravo": { look: LOOKS.architect, left: "thumbsUp", right: "down", face: "delighted", tilt: 4, extras: sparkle(-136, 196, 13) + sparkle(120, 44, 16) + sparkle(140, 90, 9) },
  "ceo-puzzled": { look: LOOKS.ceo, left: "down", right: "underChin", face: "pensive", tilt: 5, extras: questionMark(124, 54) },
  "ceo-hello": { look: LOOKS.ceo, left: "down", right: "waves", face: "happy", tilt: -4 },
  "ceo-happy": { look: LOOKS.ceo, left: "down", right: "thumbsUp", face: "delighted", tilt: -4 },
  customer: { look: LOOKS.customer, left: "down", right: "explains", face: "talking", tilt: 5 },
  "customer-phone": { look: LOOKS.customer, left: "down", right: "forward", face: "happy", tilt: 5, props: at(108, 254, 10, 1, PROPS.phone) },
  offers: { look: LOOKS.offers, left: "holdsBoth", right: "holdsBoth", face: "happy", tilt: -4, props: at(0, 306, -4, 0.95, PROPS.catalogue) },
  contracts: { look: LOOKS.contracts, left: "holdsBoth", right: "holdsBoth", face: "focused", props: at(0, 302, 4, 0.95, PROPS.contract) },
  notifications: { look: LOOKS.notifications, left: "down", right: "forward", face: "happy", tilt: 4, props: at(112, 264, 10, 0.95, PROPS.envelope) },
  payment: { look: LOOKS.payment, left: "down", right: "forward", face: "happy", tilt: -4, props: at(112, 268, -10, 0.95, PROPS.banknote) },
  seller: { look: LOOKS.seller, left: "down", right: "explains", face: "talking", tilt: 4 },
  "seller-curls": { look: LOOKS.sellerCurls, left: "down", right: "down", face: "happy", tilt: -4 },
  "seller-blond": { look: LOOKS.sellerBlond, left: "thumbsUp", right: "down", face: "happy", tilt: 4 },
  stockist: { look: LOOKS.stockist, left: "holdsBox", right: "holdsBox", face: "happy", props: at(0, 316, 0, 1, PROPS.box) },
  // Hangs from the "badly organised" cost curve: his hands follow its slope.
  "maintainer-hanging": { look: LOOKS.maintainer, left: "hangs", right: "hangs", face: "panicked", tilt: 6, drawLegs: kickingLegs, extras: sweatDrop(-136, 190) + sweatDrop(150, 196) + at(130, 350, 24, 0.95, PROPS.wrench) },
  conway: { look: LOOKS.conway, left: "down", right: "explains", face: "talking", tilt: 4 },
  accountant: { look: LOOKS.accountant, left: "down", right: "forward", face: "happy", tilt: -4, props: at(108, 258, 10, 0.9, PROPS.calculator) },
};

// --- Machines: a gear with the face of the colleague it replaces, and the same prop ------

const TOOTH_COUNT = 8;
const gearPath = (() => {
  const step = (2 * Math.PI) / TOOTH_COUNT;
  const point = (radius, angle) => `${(radius * Math.cos(angle)).toFixed(1)} ${(radius * Math.sin(angle)).toFixed(1)}`;
  const teeth = Array.from({ length: TOOTH_COUNT }, (_, i) => {
    const middle = i * step + step / 2;
    return [point(94, middle - 0.27), point(118, middle - 0.17), point(118, middle + 0.17), point(94, middle + 0.27)].join("L");
  });
  return `M${teeth.join("L")}Z`;
})();

const drawMachine = ({ color, face, prop, extras = "" }) => `<g transform="translate(140 130)" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
  <path d="${gearPath}" fill="${color}"/>
  <circle r="74" fill="${C.paper}"/>
  <g transform="translate(0 -8)">${drawFace(FACES[face])}</g>
  ${prop ? at(86, 78, 8, 0.95, prop) : ""}${extras}
</g>`;

const MACHINES = {
  offers: { color: DOMAIN_COLORS.offers, face: "happy", prop: PROPS.catalogue },
  contracts: { color: DOMAIN_COLORS.contracts, face: "happy", prop: PROPS.contract },
  notifications: { color: DOMAIN_COLORS.notifications, face: "happy", prop: PROPS.envelope },
  payment: { color: DOMAIN_COLORS.payment, face: "happy", prop: PROPS.banknote },
  "payment-refusing": { color: DOMAIN_COLORS.payment, face: "refusing", prop: PROPS.banknote },
  // The duplicates built by a second team: same role, another shade.
  "contracts-duplicate": { color: "#8E9BF2", face: "happy", prop: PROPS.contract },
  "payment-duplicate": { color: "#8AD3AE", face: "happy", prop: PROPS.banknote },
  sales: { color: DOMAIN_COLORS.sales, face: "worried", prop: PROPS.priceTag, extras: sweatDrop(96, -84) },
  adapter: { color: C.grey, face: "worried", extras: sweatDrop(96, -84) },
  fraud: { color: DOMAIN_COLORS.fraud, face: "pensive", prop: PROPS.magnifier },
  neutral: { color: DOMAIN_COLORS.neutral, face: "happy" },
  "neutral-works": { color: DOMAIN_COLORS.neutral, face: "focused", extras: at(0, -14, 0, 0.95, HEADWEAR.hardHat) },
};

// --- Files -----------------------------------------------------------------------

const writeSvg = (folder, name, width, height, drawing) => {
  mkdirSync(join(assetsDir, folder), { recursive: true });
  writeFileSync(
    join(assetsDir, folder, `${name}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n${drawing}\n</svg>\n`,
  );
};

Object.entries(CHARACTERS).forEach(([name, character]) => writeSvg("characters", name, 400, 500, drawCharacter(character)));
Object.entries(MACHINES).forEach(([name, machine]) => writeSvg("machines", name, 280, 260, drawMachine(machine)));

const TEAM = [CHARACTERS.offers, CHARACTERS["ceo-hello"], CHARACTERS["architect-hello"], CHARACTERS.seller, CHARACTERS.stockist];
writeSvg("characters", "team", 1500, 500, TEAM.map((character, i) => `<g transform="translate(${i * 275} 0)">${drawCharacter(character)}</g>`).join("\n"));
