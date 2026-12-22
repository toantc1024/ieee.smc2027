import QRCode from "qrcode";

export const CONFERENCE_BANK_INFO = {
  bankId: "VCB",
  bankName: "Vietcombank - Thu Duc Branch, Ho Chi Minh City",
  accountNo: "0381000385642",
  accountName: "TRUONG DH SU PHAM KY THUAT TPHCM",
  swiftBic: "BFTVVNVX",
  address: "01 Vo Van Ngan, Linh Chieu Ward, Thu Duc City, Ho Chi Minh City, Vietnam",
};

export interface FeeTier {
  id: "AUTHOR" | "IEEE_MEMBER" | "STUDENT" | "REGULAR";
  label: string;
  badge: string;
  vnd: number;
  usd: number;
  description: string;
  requiresPaper: boolean;
  features: string[];
}

export const REGISTRATION_FEES: Record<FeeTier["id"], FeeTier> = {
  AUTHOR: {
    id: "AUTHOR",
    label: "IEEE Member Author",
    badge: "Paper ID Required",
    vnd: 14500000,
    usd: 580,
    description: "Primary author rate covering publication and presentation of 1 accepted paper.",
    requiresPaper: true,
    features: [
      "Covers 1 accepted paper in IEEE Xplore®",
      "Technical sessions, keynotes & workshops",
      "Conference kit, lunches & Gala Banquet",
    ],
  },
  IEEE_MEMBER: {
    id: "IEEE_MEMBER",
    label: "IEEE / SMCS Attendee",
    badge: "Member Rate",
    vnd: 11250000,
    usd: 450,
    description: "Discounted non-author attendee pass for active IEEE and SMC Society members.",
    requiresPaper: false,
    features: [
      "All plenary keynotes & technical sessions",
      "Conference kit, lunches & Gala Banquet",
      "Official IEEE SMC attendance certificate",
    ],
  },
  STUDENT: {
    id: "STUDENT",
    label: "Student Delegate",
    badge: "Student ID Required",
    vnd: 8750000,
    usd: 350,
    description: "Full-time undergraduate, master's, and PhD students with valid student ID.",
    requiresPaper: false,
    features: [
      "All technical sessions & tutorials",
      "Student kit & daily networking lunches",
      "Young Professionals & Fellows forum",
    ],
  },
  REGULAR: {
    id: "REGULAR",
    label: "Non-Member Author / Delegate",
    badge: "Standard Rate",
    vnd: 17000000,
    usd: 680,
    description: "Standard rate for non-IEEE authors or industry and academic delegates.",
    requiresPaper: false,
    features: [
      "Full access to sessions, panels & exhibits",
      "Conference kit, lunches & Gala Banquet",
      "Official attendance certificate",
    ],
  },
};

export { formatVND, formatUSD } from "./utils";

/**
 * Generates an official unique registration code like: SMC27-K8F291
 */
export function generateRegistrationCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let randomPart = "";
  for (let i = 0; i < 6; i++) {
    randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `SMC27-${randomPart}`;
}

/**
 * Returns the exact transfer syntax for automated bank reconciliation
 */
export function getTransferSyntax(registrationCode: string): string {
  return `SMC2027 ${registrationCode.replace(/[^A-Za-z0-9]/g, "")}`;
}

export const USD_TO_VND_RATE = 25000;

/**
 * Generates official VietQR NAPAS 24/7 image URL (always denominated in VND)
 */
export function getVietQrUrl(
  registrationCode: string,
  amount: number,
  currency: string = "VND"
): string {
  const syntax = getTransferSyntax(registrationCode);
  const vndAmount =
    currency.toUpperCase() === "USD"
      ? Math.round(amount * USD_TO_VND_RATE)
      : Math.round(amount);
  return `https://img.vietqr.io/image/${CONFERENCE_BANK_INFO.bankId}-${CONFERENCE_BANK_INFO.accountNo}-compact2.png?amount=${vndAmount}&addInfo=${encodeURIComponent(syntax)}&accountName=${encodeURIComponent(CONFERENCE_BANK_INFO.accountName)}`;
}

/**
 * Generate Base64 QR Code SVG/PNG data URL locally (Great Firewall safe, zero CDN)
 */
export async function generateQrDataUrl(text: string): Promise<string> {
  try {
    return await QRCode.toDataURL(text, {
      errorCorrectionLevel: "H",
      margin: 2,
      width: 320,
      color: {
        dark: "#002244",
        light: "#ffffff",
      },
    });
  } catch (error) {
    console.error("Error generating local QR code:", error);
    return "";
  }
}
