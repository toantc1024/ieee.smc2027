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
    label: "IEEE SMC Member",
    badge: "SMC Society Rate",
    vnd: 22500000,
    usd: 900,
    description: "Official Early Bird rate for active IEEE Systems, Man, and Cybernetics Society members.",
    requiresPaper: true,
    features: [
      "Covers 1 accepted paper in IEEE Xplore®",
      "Technical sessions, keynotes & workshops",
      "Conference kit, lunches & Gala Banquet",
    ],
  },
  IEEE_MEMBER: {
    id: "IEEE_MEMBER",
    label: "IEEE Member",
    badge: "IEEE Member Rate",
    vnd: 23750000,
    usd: 950,
    description: "Official Early Bird rate for active IEEE members covering paper publication and full access.",
    requiresPaper: false,
    features: [
      "Covers 1 accepted paper in IEEE Xplore®",
      "Conference kit, lunches & Gala Banquet",
      "Official IEEE SMC attendance certificate",
    ],
  },
  STUDENT: {
    id: "STUDENT",
    label: "IEEE SMC Student / Life Member",
    badge: "Student / Life Rate",
    vnd: 11250000,
    usd: 450,
    description: "Discounted Early Bird rate for IEEE SMC Student Members ($450) and Life Members ($500).",
    requiresPaper: false,
    features: [
      "Covers 1 accepted paper in IEEE Xplore®",
      "Delegate kit & daily networking lunches",
      "All technical sessions & tutorials",
    ],
  },
  REGULAR: {
    id: "REGULAR",
    label: "Non-IEEE Member",
    badge: "Standard Rate",
    vnd: 26250000,
    usd: 1050,
    description: "Standard Early Bird rate for non-IEEE authors or industry and academic delegates.",
    requiresPaper: false,
    features: [
      "Covers 1 accepted paper in IEEE Xplore®",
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
