import * as functions from "firebase-functions";
import * as nodemailer from "nodemailer";

const RECIPIENTS = [
  "simoniouswu122@gmail.com",
  "stan.wu10@gmail.com",
];

interface SaleEmailData {
  wineName: string;
  vintage: number;
  salePrice: number;
  buyerName?: string;
  soldAt: Date;
}

export async function sendSaleEmail(data: SaleEmailData): Promise<void> {
  let gmailUser: string;
  let gmailPass: string;

  try {
    const config = functions.config();
    gmailUser = config.gmail?.user;
    gmailPass = config.gmail?.pass;
  } catch {
    console.warn("Gmail config not available, skipping email.");
    return;
  }

  if (!gmailUser || !gmailPass) {
    console.warn(
      "Gmail credentials not configured. Run: firebase functions:config:set gmail.user=\"...\" gmail.pass=\"...\""
    );
    return;
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: gmailUser, pass: gmailPass },
  });

  const priceStr = `$${data.salePrice.toLocaleString()}`;
  const dateStr = data.soldAt.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 500px; margin: 0 auto;">
      <div style="background: #722f37; color: #fff; padding: 20px; border-radius: 12px 12px 0 0; text-align: center;">
        <h2 style="margin: 0;">🍷 Wine Sold!</h2>
      </div>
      <div style="background: #fff; padding: 24px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 12px 12px;">
        <h3 style="margin: 0 0 4px; color: #1a1a1a;">${data.wineName}</h3>
        <p style="margin: 0 0 16px; color: #888;">Vintage ${data.vintage}</p>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; color: #888; font-size: 0.85rem;">Sale Price</td>
            <td style="padding: 8px 0; text-align: right; font-weight: 700; color: #2e7d32; font-size: 1.1rem;">${priceStr}</td>
          </tr>
          ${data.buyerName ? `<tr>
            <td style="padding: 8px 0; color: #888; font-size: 0.85rem;">Buyer</td>
            <td style="padding: 8px 0; text-align: right; font-weight: 600;">${data.buyerName}</td>
          </tr>` : ""}
          <tr>
            <td style="padding: 8px 0; color: #888; font-size: 0.85rem;">Date</td>
            <td style="padding: 8px 0; text-align: right;">${dateStr}</td>
          </tr>
        </table>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"Burgundy Bidding" <${gmailUser}>`,
    to: RECIPIENTS.join(", "),
    subject: `Wine Sold: ${data.wineName} ${data.vintage} — ${priceStr}`,
    html,
  });

  console.log(`Sale email sent for ${data.wineName} ${data.vintage}`);
}
