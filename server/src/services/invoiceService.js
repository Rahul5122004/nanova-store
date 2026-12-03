import PDFDocument from 'pdfkit';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import QRCode from 'qrcode';
import { query, getOne } from '../db/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const invoicesDir = path.join(__dirname, '../../uploads/invoices');
const cardsDir = path.join(__dirname, '../../uploads/cards');

if (!fs.existsSync(invoicesDir)) {
  fs.mkdirSync(invoicesDir, { recursive: true });
}
if (!fs.existsSync(cardsDir)) {
  fs.mkdirSync(cardsDir, { recursive: true });
}

export function formatINR(val) {
  const num = Number(val || 0);
  return 'Rs. ' + num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Register custom cursive and serif fonts if available, or gracefully fallback
 */
function setupFonts(doc) {
  const scriptFontPath = path.join(__dirname, '../../assets/fonts/script.ttf');
  const serifFontPath = path.join(__dirname, '../../assets/fonts/serif.ttf');
  const serifBoldFontPath = path.join(__dirname, '../../assets/fonts/serif-bold.ttf');

  let hasScript = false;
  let hasSerif = false;
  let hasSerifBold = false;

  try {
    if (fs.existsSync(scriptFontPath)) {
      doc.registerFont('CustomScript', scriptFontPath);
      hasScript = true;
    }
  } catch (e) {}

  try {
    if (fs.existsSync(serifFontPath)) {
      doc.registerFont('CustomSerif', serifFontPath);
      hasSerif = true;
    }
  } catch (e) {}

  try {
    if (fs.existsSync(serifBoldFontPath)) {
      doc.registerFont('CustomSerifBold', serifBoldFontPath);
      hasSerifBold = true;
    }
  } catch (e) {}

  return {
    script: hasScript ? 'CustomScript' : 'Times-Italic',
    serif: hasSerif ? 'CustomSerif' : 'Times-Roman',
    serifBold: hasSerifBold ? 'CustomSerifBold' : (hasSerif ? 'CustomSerif' : 'Times-Bold'),
    sans: 'Helvetica',
    sansBold: 'Helvetica-Bold'
  };
}

/**
 * Draw decorative vector golden botanical branch
 */
function drawBotanicalBranch(doc, x, y, scale = 0.7, flip = false) {
  doc.save();
  const dir = flip ? -1 : 1;
  doc.strokeColor('#C89D35').lineWidth(1.0 * scale);

  // Central stem curve
  doc.moveTo(x, y)
     .bezierCurveTo(x + 6 * dir * scale, y + 16 * scale, x + 3 * dir * scale, y + 36 * scale, x + 8 * dir * scale, y + 52 * scale)
     .stroke();

  // Branching golden leaves
  const leafNodes = [
    { dy: 10, dx: 6 * dir, rx: 5.5, ry: 2.5, angle: 30 * dir },
    { dy: 20, dx: -4 * dir, rx: 5, ry: 2.3, angle: -25 * dir },
    { dy: 30, dx: 6.5 * dir, rx: 5.5, ry: 2.5, angle: 35 * dir },
    { dy: 40, dx: -5 * dir, rx: 4.5, ry: 2.2, angle: -30 * dir },
    { dy: 48, dx: 6 * dir, rx: 5, ry: 2.3, angle: 25 * dir },
    { dy: 54, dx: 1 * dir, rx: 4, ry: 2.0, angle: 0 }
  ];

  for (const node of leafNodes) {
    doc.save();
    doc.translate(x + node.dx * scale, y + node.dy * scale);
    doc.rotate(node.angle);
    doc.ellipse(0, 0, node.rx * scale, node.ry * scale)
       .fillAndStroke('#D4AF37', '#B8860B');
    doc.restore();
  }

  doc.restore();
}

/**
 * Draw luxury decorative golden corner ribbon
 */
function drawCornerRibbon(doc, x, y, flipX = false, flipY = false) {
  doc.save();
  doc.translate(x, y);
  if (flipX) doc.scale(-1, 1);
  if (flipY) doc.scale(1, -1);

  // Outer ribbon curve
  doc.path('M 0,26 Q 11,11 26,0 L 36,0 Q 16,16 0,36 Z')
     .fillAndStroke('#D4AF37', '#B8860B');

  // Inner highlight sheen
  doc.path('M 3,28 Q 13,13 28,3 L 32,5 Q 16,16 5,32 Z')
     .fillColor('#F5E29D')
     .fill();

  doc.restore();
}

/**
 * Render the Official Luxury Gift & Thank You Card using the client's custom artwork images
 */
async function renderThankYouCard(doc, fonts, order, cardX, cardY, cardW, cardH) {
  const frontPath = path.join(__dirname, '../../assets/cards/gift-card-front.png');
  const backPath = path.join(__dirname, '../../assets/cards/gift-card-back.png');
  const hasFront = fs.existsSync(frontPath);
  const hasBack = fs.existsSync(backPath);

  if (hasFront || hasBack) {
    // Draw subtle luxury outer container
    doc.roundedRect(cardX, cardY, cardW, cardH, 8)
       .fillAndStroke('#FAF6EE', '#C89D35');

    const padX = 12;
    const padY = 10;
    const innerW = cardW - padX * 2;
    const innerH = cardH - padY * 2 - 14; // Reserve 14pt at bottom for Card Ref footer

    if (hasFront && hasBack) {
      // Fit Front (1024x488 -> aspect 2.098) and Back (1024x512 -> aspect 2.0) stacked vertically & centered
      const gap = 8;
      const maxImgW = Math.min(innerW, Math.floor((innerH - gap) / 0.98));
      const frontH = Math.round(maxImgW * (488 / 1024));
      const backH = Math.round(maxImgW * (512 / 1024));
      const totalImgsH = frontH + gap + backH;
      const startX = cardX + (cardW - maxImgW) / 2;
      const startY = cardY + padY + Math.max(0, (innerH - totalImgsH) / 2);

      doc.image(frontPath, startX, startY, { width: maxImgW, height: frontH });
      doc.image(backPath, startX, startY + frontH + gap, { width: maxImgW, height: backH });
    } else {
      const singlePath = hasFront ? frontPath : backPath;
      const singleW = Math.min(innerW, Math.floor(innerH / 0.5));
      const singleH = Math.round(singleW * 0.5);
      const startX = cardX + (cardW - singleW) / 2;
      const startY = cardY + padY + Math.max(0, (innerH - singleH) / 2);
      doc.image(singlePath, startX, startY, { width: singleW, height: singleH });
    }

    // Compact luxury caption strip at bottom of card frame
    const capY = cardY + cardH - 16;
    const cardNo = `SN-${order.order_number.replace('NAN-', '')}`;
    doc.fillColor('#6E4F1E')
       .font(fonts.sansBold)
       .fontSize(7)
       .text(`THANK YOU FOR SHOPPING WITH US  •  CARD REF: ${cardNo}  •  ORDER #${order.order_number}`, cardX + 8, capY, {
         align: 'center',
         width: cardW - 16
       });
    return;
  }

  const isTees = order.brand_code === 'nanova_tees';

  // Palette: Luxury warm champagne gold
  const cardBg = '#FAF5EB';
  const cardBorderGold = '#C89D35';
  const cardInnerGold = '#DFBE6B';
  const textBronze = '#704A15';
  const textWarmBrown = '#8A5B18';
  const textDarkGold = '#4A3515';
  const quoteColor = '#D4AF37';

  // 1. Card Container (Compact rounded rectangle with warm champagne fill)
  doc.roundedRect(cardX, cardY, cardW, cardH, 10)
     .fillAndStroke(cardBg, cardBorderGold);

  // 2. Inner delicate gold border
  doc.lineWidth(0.8)
     .roundedRect(cardX + 4, cardY + 4, cardW - 8, cardH - 8, 7)
     .stroke(cardInnerGold);

  // 3. Luxury Golden Ribbons on corners
  drawCornerRibbon(doc, cardX, cardY, false, false);
  drawCornerRibbon(doc, cardX + cardW, cardY + cardH, true, true);

  // 4. Botanical Foliage Flourishes on Left and Right borders
  drawBotanicalBranch(doc, cardX + 18, cardY + 35, 0.75, false);
  drawBotanicalBranch(doc, cardX + cardW - 18, cardY + 35, 0.75, true);

  // 5. TOP SECTION: Official Nanova Logo Emblem + Cursive "Thank You"
  const logoPath = path.join(__dirname, '../../assets/logo.png');
  const hasLogo = fs.existsSync(logoPath);

  let currY = cardY + 8;

  if (hasLogo) {
    const logoSize = 28;
    const logoX = cardX + (cardW - logoSize) / 2;
    // Circular gold emblem backing
    doc.circle(logoX + logoSize / 2, currY + logoSize / 2, logoSize / 2 + 2)
       .fillAndStroke('#FFFDF9', cardBorderGold);
    doc.image(logoPath, logoX, currY, { width: logoSize, height: logoSize });
    currY += logoSize + 4;
  } else {
    currY += 4;
  }

  // Title: "Thank You" in elegant script calligraphy
  doc.fillColor(textBronze)
     .font(fonts.script)
     .fontSize(21)
     .text('Thank You', cardX + 30, currY, { align: 'center', width: cardW - 60 });

  currY += 26;

  // Subtitle: "For choosing Us."
  const greetingNote = isTees
    ? "For choosing Us  *  We're grateful to be part of your style journey & vibe."
    : "For choosing Us  *  We're grateful to be part of your special moments.";

  doc.fillColor(textWarmBrown)
     .font(fonts.serif)
     .fontSize(8)
     .text(greetingNote, cardX + 30, currY, { align: 'center', width: cardW - 60 });

  // 6. Horizontal Subtle Golden Divider
  const divY = currY + 14;
  doc.save()
     .strokeColor('#E2CCA1')
     .lineWidth(0.5)
     .dash(3, { space: 2 })
     .moveTo(cardX + 35, divY)
     .lineTo(cardX + cardW - 35, divY)
     .stroke()
     .restore();

  // 7. BOTTOM SECTION (2-Column: QR Code on Left | Quote & Keepsake on Right)
  const bottomY = divY + 8;

  // --- COLUMN A (LEFT): QR Code & Follow ---
  const qrBoxX = cardX + 30;
  const qrBoxW = 125;

  // Generate real scannable QR Code
  let qrBuffer = null;
  try {
    const qrTarget = order.instagram_url || `https://www.instagram.com/${order.instagram_handle?.replace('@', '')}` || 'https://nanova-tees.loca.lt';
    qrBuffer = await QRCode.toBuffer(qrTarget, {
      margin: 1,
      width: 140,
      color: {
        dark: '#4A3515',
        light: '#FAF5EB'
      }
    });
  } catch (e) {
    console.warn('[QR Code Generation Warning]:', e.message);
  }

  const qrSize = 54;
  const qrX = qrBoxX + (qrBoxW - qrSize) / 2;
  const qrY = bottomY;

  if (qrBuffer) {
    doc.image(qrBuffer, qrX, qrY, { width: qrSize, height: qrSize });
  } else {
    doc.roundedRect(qrX, qrY, qrSize, qrSize, 5).fillAndStroke('#FFFDF9', cardBorderGold);
    doc.fillColor(textBronze).font(fonts.sansBold).fontSize(7).text('SCAN ME', qrX, qrY + 22, { align: 'center', width: qrSize });
  }

  // Pill badge: [ SCAN & FOLLOW US ]
  const badgeY = qrY + qrSize + 4;
  const badgeW = 92;
  const badgeX = qrBoxX + (qrBoxW - badgeW) / 2;

  doc.roundedRect(badgeX, badgeY, badgeW, 13, 6)
     .fillAndStroke('#F2E2C4', cardBorderGold);

  doc.fillColor(textBronze)
     .font(fonts.sansBold)
     .fontSize(6.5)
     .text('SCAN & FOLLOW US', badgeX, badgeY + 3, { align: 'center', width: badgeW });

  // Friendly subtext
  doc.fillColor('#6E4F1E')
     .font(fonts.sans)
     .fontSize(6)
     .text('Stay connected for new collections!', qrBoxX, badgeY + 14, { align: 'center', width: qrBoxW });

  // --- COLUMN B (RIGHT): Heartwarming Quote & Card Keepsake ---
  const quoteBoxX = cardX + 165;
  const quoteBoxW = cardW - 195;
  let qY = bottomY;

  // Golden Quote Marks
  doc.fillColor(quoteColor)
     .font(fonts.serif)
     .fontSize(16)
     .text('"', quoteBoxX, qY - 2, { align: 'center', width: quoteBoxW });

  qY += 10;

  // Heartwarming Quote text
  const quoteText = isTees
    ? 'Wear your vibe with pride.\nThank you for letting us be part of your story. *'
    : 'Every gift tells a story.\nThank you for letting us be part of yours. *';

  doc.fillColor(textDarkGold)
     .font(fonts.serif)
     .fontSize(8.5)
     .text(quoteText, quoteBoxX, qY, { align: 'center', width: quoteBoxW, lineGap: 2 });

  qY += 24;

  // Card Reference Box
  const cardNoBoxW = 155;
  const cardNoBoxX = quoteBoxX + (quoteBoxW - cardNoBoxW) / 2;
  const cardNo = `SN-${order.order_number.replace('NAN-', '')}`;

  doc.roundedRect(cardNoBoxX, qY, cardNoBoxW, 16, 5)
     .fillAndStroke('#FFFDF9', cardBorderGold);

  doc.fillColor(textBronze)
     .font(fonts.sansBold)
     .fontSize(7.5)
     .text(`Card No.:  ${cardNo}`, cardNoBoxX, qY + 4, { align: 'center', width: cardNoBoxW });

  qY += 19;

  // Calligraphy accent
  const cursiveTagline = isTees ? 'Wear Your Vibe *' : 'Making Every Moment Special *';
  doc.fillColor(textWarmBrown)
     .font(fonts.script)
     .fontSize(10.5)
     .text(cursiveTagline, quoteBoxX, qY, { align: 'center', width: quoteBoxW });

  // 8. CARD FOOTER SOCIAL BAR
  const footY = cardY + cardH - 18;
  doc.roundedRect(cardX + 8, footY, cardW - 16, 14, 4)
     .fill('#F4E8D1');

  const igHandle = isTees ? '@nanova_tees' : '@surprise_nova_11.11';
  const contactText = `Instagram: ${order.instagram_handle || igHandle}       *       WhatsApp / Phone: +91 7904756012`;
  doc.fillColor('#634515')
     .font(fonts.sansBold)
     .fontSize(7)
     .text(contactText, cardX + 10, footY + 3, { align: 'center', width: cardW - 20 });
}

/**
 * Convert an INR amount into Indian English words (e.g. "INR One Thousand Two Hundred Fifty Only")
 */
function numberToIndianWords(amount) {
  const num = Math.round(Number(amount || 0));
  if (num === 0) return 'INR Zero Only';
  if (num < 0) return `INR Minus ${numberToIndianWords(Math.abs(num)).replace(/^INR\s+/, '')}`;

  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen'
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const twoDigits = (n) => {
    if (n < 20) return ones[n];
    const t = Math.floor(n / 10);
    const o = n % 10;
    return o > 0 ? `${tens[t]} ${ones[o]}` : tens[t];
  };

  const threeDigits = (n) => {
    const h = Math.floor(n / 100);
    const rem = n % 100;
    if (h > 0 && rem > 0) return `${ones[h]} Hundred ${twoDigits(rem)}`;
    if (h > 0) return `${ones[h]} Hundred`;
    return twoDigits(rem);
  };

  let remaining = num;
  const parts = [];

  const crore = Math.floor(remaining / 10000000);
  if (crore > 0) {
    parts.push(`${threeDigits(crore)} Crore`);
    remaining %= 10000000;
  }
  const lakh = Math.floor(remaining / 100000);
  if (lakh > 0) {
    parts.push(`${twoDigits(lakh)} Lakh`);
    remaining %= 100000;
  }
  const thousand = Math.floor(remaining / 1000);
  if (thousand > 0) {
    parts.push(`${twoDigits(thousand)} Thousand`);
    remaining %= 1000;
  }
  if (remaining > 0) {
    parts.push(threeDigits(remaining));
  }

  return `INR ${parts.join(' ').trim()} Only`;
}

/**
 * Strip characters outside WinAnsi range so built-in PDF fonts never emit garbled glyphs
 */
function safeText(val, fallback = '') {
  if (val === null || val === undefined) return fallback;
  return String(val)
    .replace(/₹/g, 'Rs. ')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim() || fallback;
}

/**
 * Draw the executive items table header row
 */
function drawItemsTableHeader(doc, fonts, marginX, tableY, contentW, headerBg) {
  const thH = 24;
  doc.roundedRect(marginX, tableY, contentW, thH, 4).fill(headerBg);
  doc.fillColor('#FFFFFF')
     .font(fonts.sansBold)
     .fontSize(7.5)
     .text('#', marginX + 6, tableY + 8, { width: 22, align: 'center' })
     .text('ITEM & SPECIFICATION', marginX + 34, tableY + 8, { width: 214 })
     .text('SKU', marginX + 252, tableY + 8, { width: 70 })
     .text('QTY', marginX + 324, tableY + 8, { width: 38, align: 'center' })
     .text('UNIT PRICE', marginX + 366, tableY + 8, { width: 70, align: 'right' })
     .text('AMOUNT', marginX + 440, tableY + 8, { width: 74, align: 'right' });
  return thH;
}

/**
 * Generate Complete Executive A4 Invoice PDF (Bill Only — Clean Corporate Luxury Layout)
 */
export async function generateInvoicePdf(orderId) {
  const order = await getOne(
    `SELECT o.*, c.full_name as customer_name, c.phone as customer_phone,
            c.address, c.city, c.district, c.state, c.pin_code,
            b.code as brand_code, b.name as brand_name, b.tagline as brand_tagline,
            b.phone as brand_phone, b.whatsapp as brand_whatsapp,
            b.instagram_handle, b.instagram_url
     FROM orders o
     JOIN customers c ON o.customer_id = c.id
     JOIN brands b ON o.brand_id = b.id
     WHERE o.id = ?`,
    [orderId]
  );

  if (!order) {
    throw new Error('Order not found for PDF invoice generation.');
  }

  const items = await query(
    `SELECT oi.*, p.sku as product_sku
     FROM order_items oi
     JOIN products p ON oi.product_id = p.id
     WHERE oi.order_id = ?`,
    [orderId]
  );

  // Fetch optional store email setting from business_settings
  const emailRow = await getOne(
    `SELECT setting_value FROM business_settings WHERE setting_key = 'contact_email'`
  );
  const storeEmail = safeText(emailRow?.setting_value, 'novaenterprises003@gmail.com');

  let invoice = await getOne('SELECT * FROM invoices WHERE order_id = ?', [orderId]);
  const invoiceNumber = invoice ? invoice.invoice_number : `INV-${order.order_number.replace('NAN-', '')}`;

  if (!invoice) {
    const today = new Date().toISOString().split('T')[0];
    await query(
      `INSERT INTO invoices (invoice_number, order_id, brand_id, customer_name, customer_phone, customer_address, subtotal, delivery_charges, discount_amount, gst_rate, gst_amount, total_amount, invoice_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?)`,
      [
        invoiceNumber,
        orderId,
        order.brand_id,
        order.customer_name,
        order.customer_phone,
        `${order.address}, ${order.city}, ${order.district}, ${order.state} - ${order.pin_code}`,
        order.subtotal,
        order.delivery_charges,
        order.discount_amount,
        order.final_amount,
        today
      ]
    );
  }

  const doc = new PDFDocument({ margin: 36, size: 'A4' });
  const filename = `${invoiceNumber}.pdf`;
  const filePath = path.join(invoicesDir, filename);
  const writeStream = fs.createWriteStream(filePath);
  doc.pipe(writeStream);

  const fonts = setupFonts(doc);

  // Executive Color System (Brand-tailored, crisp corporate contrast)
  const isTees = order.brand_code === 'nanova_tees';
  const darkPrimary = isTees ? '#0F172A' : '#1C1917';   // Obsidian Slate / Espresso Charcoal
  const accentColor = isTees ? '#1D4ED8' : '#B45309';   // Executive Cobalt / Warm Burnished Gold
  const softTint = isTees ? '#F8FAFC' : '#FAF8F5';      // Subtle Ivory / Cool Slate tint
  const headerStripBg = isTees ? '#EEF2FF' : '#FEF3C7'; // Delicate label tint
  const borderColor = isTees ? '#CBD5E1' : '#E5DCC5';   // Refined hairline border
  const mutedText = '#64748B';
  const bodyText = '#1E293B';

  const pageW = 595.28;
  const pageH = 841.89;
  const marginX = 36;
  const contentW = pageW - marginX * 2; // 523.28

  // Pre-generate crisp Order Verification QR Code buffer
  let qrBuffer = null;
  try {
    const qrPayload = `NANOVA VERIFIED INVOICE | Inv: ${invoiceNumber} | Order: ${order.order_number} | Brand: ${order.brand_name} | Total: INR ${Number(order.final_amount || 0).toFixed(2)}`;
    qrBuffer = await QRCode.toBuffer(qrPayload, {
      margin: 1,
      width: 140,
      color: { dark: darkPrimary, light: '#FFFFFF' }
    });
  } catch (e) {
    qrBuffer = null;
  }

  // ==========================================================
  // 0. TOP ACCENT BAR
  // ==========================================================
  doc.rect(0, 0, pageW, 6).fill(accentColor);

  // ==========================================================
  // 1. EXECUTIVE HEADER (Logo + Brand Identity | TAX INVOICE)
  // ==========================================================
  const headerTop = 26;
  const logoPath = path.join(__dirname, '../../assets/logo.png');
  const hasLogo = fs.existsSync(logoPath);

  let brandTextX = marginX;
  if (hasLogo) {
    // Sleek black framed emblem so logo integrates cleanly
    doc.roundedRect(marginX, headerTop, 46, 46, 8).fill('#0A0A0D');
    doc.image(logoPath, marginX + 5, headerTop + 5, { width: 36, height: 36 });
    brandTextX = marginX + 58;
  }

  doc.fillColor(darkPrimary)
     .font(fonts.sansBold)
     .fontSize(18)
     .text(safeText(order.brand_name, 'NANOVA').toUpperCase(), brandTextX, headerTop + 1);

  doc.fillColor(accentColor)
     .font(fonts.sansBold)
     .fontSize(8)
     .text(safeText(order.brand_tagline, 'MADE TO MAKE YOU SMILE').toUpperCase(), brandTextX, headerTop + 23);

  doc.fillColor(mutedText)
     .font(fonts.sans)
     .fontSize(7.5)
     .text('A Unit of Nanova Enterprises  •  Coimbatore, India', brandTextX, headerTop + 35);

  // Right Side: TAX INVOICE Title + Payment Badge + Meta
  const rightMetaX = marginX + contentW - 190;
  doc.fillColor(darkPrimary)
     .font(fonts.sansBold)
     .fontSize(20)
     .text('TAX INVOICE', rightMetaX, headerTop - 2, { width: 190, align: 'right' });

  // Status Pill
  const rawPayStatus = String(order.payment_status || 'PENDING').toUpperCase();
  const isPaid = rawPayStatus === 'PAID' || rawPayStatus === 'VERIFIED';
  const isCod = order.payment_method === 'COD';
  const statusLabel = isPaid ? 'PAID' : isCod ? 'CASH ON DELIVERY' : rawPayStatus.replace(/_/g, ' ');
  const pillBg = isPaid ? '#DCFCE7' : isCod ? '#E0E7FF' : '#FEF3C7';
  const pillFg = isPaid ? '#166534' : isCod ? '#1E40AF' : '#92400E';
  const pillW = Math.min(130, Math.max(54, statusLabel.length * 5.6 + 16));
  const pillX = marginX + contentW - pillW;
  const pillY = headerTop + 24;

  doc.roundedRect(pillX, pillY, pillW, 15, 4).fill(pillBg);
  doc.fillColor(pillFg)
     .font(fonts.sansBold)
     .fontSize(7)
     .text(statusLabel, pillX, pillY + 4, { width: pillW, align: 'center' });

  const formattedDate = new Date(order.created_at || Date.now()).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  doc.fillColor(mutedText)
     .font(fonts.sans)
     .fontSize(8)
     .text('Invoice No:', rightMetaX + 48, headerTop + 45, { width: 52, align: 'left' })
     .text('Date:', rightMetaX + 48, headerTop + 57, { width: 52, align: 'left' });

  doc.fillColor(darkPrimary)
     .font(fonts.sansBold)
     .fontSize(8)
     .text(invoiceNumber, rightMetaX + 94, headerTop + 45, { width: 96, align: 'right' })
     .text(formattedDate, rightMetaX + 94, headerTop + 57, { width: 96, align: 'right' });

  // Clean Divider Rule
  const dividerY = headerTop + 74;
  doc.strokeColor(borderColor).lineWidth(1)
     .moveTo(marginX, dividerY)
     .lineTo(marginX + contentW, dividerY)
     .stroke();

  // ==========================================================
  // 2. SELLER & CUSTOMER DETAILS PANELS
  // ==========================================================
  const panelY = dividerY + 12;
  const panelH = 98;
  const panelGap = 14;
  const panelW = (contentW - panelGap) / 2;

  const sellerPhone = safeText(order.brand_phone || order.whatsapp, '7904756012');
  const sellerIg = safeText(order.instagram_handle, isTees ? '@nanova_tees' : '@surprise_nanova');

  // Left Panel: Sold By
  doc.roundedRect(marginX, panelY, panelW, panelH, 6).fillAndStroke(softTint, borderColor);
  doc.roundedRect(marginX, panelY, panelW, 20, 6).fill(headerStripBg);
  doc.rect(marginX, panelY + 14, panelW, 6).fill(headerStripBg); // square off bottom corners of header strip

  doc.fillColor(accentColor)
     .font(fonts.sansBold)
     .fontSize(7.5)
     .text('BILLED & DISPATCHED BY', marginX + 12, panelY + 6);

  doc.fillColor(darkPrimary)
     .font(fonts.sansBold)
     .fontSize(9.5)
     .text(`${safeText(order.brand_name)} (Nanova Enterprises)`, marginX + 12, panelY + 26, { width: panelW - 24 });

  doc.fillColor(bodyText)
     .font(fonts.sans)
     .fontSize(7.8)
     .text('142/79A, 2nd Street, Karunanithi Nagar, Sowripalayam,', marginX + 12, panelY + 41, { width: panelW - 24 })
     .text('Coimbatore, Tamil Nadu - 641028, India', marginX + 12, panelY + 52, { width: panelW - 24 })
     .text(`Phone: +91 ${sellerPhone}   •   IG: ${sellerIg}`, marginX + 12, panelY + 66, { width: panelW - 24 })
     .text(`Email: ${storeEmail}`, marginX + 12, panelY + 78, { width: panelW - 24 });

  // Right Panel: Bill To / Ship To
  const rightPanelX = marginX + panelW + panelGap;
  doc.roundedRect(rightPanelX, panelY, panelW, panelH, 6).fillAndStroke(softTint, borderColor);
  doc.roundedRect(rightPanelX, panelY, panelW, 20, 6).fill(headerStripBg);
  doc.rect(rightPanelX, panelY + 14, panelW, 6).fill(headerStripBg);

  doc.fillColor(accentColor)
     .font(fonts.sansBold)
     .fontSize(7.5)
     .text('BILLED & SHIPPED TO', rightPanelX + 12, panelY + 6);

  doc.fillColor(darkPrimary)
     .font(fonts.sansBold)
     .fontSize(9.5)
     .text(safeText(order.customer_name, 'Valued Customer'), rightPanelX + 12, panelY + 26, { width: panelW - 24 });

  const custAddrText = safeText(order.address, '-');
  const custCityLine = [safeText(order.city), safeText(order.district)].filter(Boolean).join(', ');
  const custStatePin = `${safeText(order.state)}${order.pin_code ? ' - ' + safeText(order.pin_code) : ''}`;

  doc.font(fonts.sans).fontSize(7.8);
  const custAddrH = Math.min(22, Math.ceil(doc.heightOfString(custAddrText, { width: panelW - 24 })));
  const custCityY = panelY + 53 + custAddrH + 3;

  doc.fillColor(bodyText)
     .font(fonts.sans)
     .fontSize(7.8)
     .text(`Phone: +91 ${safeText(order.customer_phone, '-')}`, rightPanelX + 12, panelY + 41, { width: panelW - 24 })
     .text(custAddrText, rightPanelX + 12, panelY + 53, { width: panelW - 24, height: 22, ellipsis: true })
     .text(`${custCityLine}${custCityLine && custStatePin ? ', ' : ''}${custStatePin}`, rightPanelX + 12, custCityY, { width: panelW - 24, ellipsis: true });

  // ==========================================================
  // 3. ORDER METADATA STRIP (4 Crisp Columns)
  // ==========================================================
  const metaY = panelY + panelH + 12;
  const metaH = 34;
  doc.roundedRect(marginX, metaY, contentW, metaH, 5).fillAndStroke('#FFFFFF', borderColor);

  const metaCols = [
    { label: 'ORDER REFERENCE', val: safeText(order.order_number) },
    { label: 'INVOICE DATE', val: formattedDate },
    { label: 'PAYMENT METHOD', val: order.payment_method === 'UPI_QR' ? 'UPI / Online QR' : 'Cash on Delivery' },
    { label: 'FULFILLMENT', val: safeText(order.order_status, 'CONFIRMED').replace(/_/g, ' ') }
  ];
  const metaColW = contentW / 4;

  metaCols.forEach((col, idx) => {
    const cx = marginX + idx * metaColW;
    if (idx > 0) {
      doc.strokeColor(borderColor).lineWidth(0.75)
         .moveTo(cx, metaY + 6)
         .lineTo(cx, metaY + metaH - 6)
         .stroke();
    }
    doc.fillColor(mutedText)
       .font(fonts.sansBold)
       .fontSize(6.5)
       .text(col.label, cx + 10, metaY + 6, { width: metaColW - 16 });
    doc.fillColor(darkPrimary)
       .font(fonts.sansBold)
       .fontSize(8.5)
       .text(col.val, cx + 10, metaY + 17, { width: metaColW - 16, ellipsis: true });
  });

  // ==========================================================
  // 4. ITEMIZED LINE-ITEMS TABLE
  // ==========================================================
  let tableY = metaY + metaH + 14;
  tableY += drawItemsTableHeader(doc, fonts, marginX, tableY, contentW, darkPrimary);

  let totalUnits = 0;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    totalUnits += Number(item.quantity || 0);

    const itemName = safeText(item.product_name, 'Product');
    const variantSpec = `Size: ${safeText(item.size, 'Standard')}  |  Color: ${safeText(item.color, 'Default')}`;
    const customNoteText = item.custom_note ? `Custom Note: ${safeText(item.custom_note)}` : '';
    const skuText = safeText(item.product_sku || item.sku, '-');

    // Dynamically measure description block height
    doc.font(fonts.sansBold).fontSize(8.5);
    const nameH = doc.heightOfString(itemName, { width: 214 });
    const noteH = customNoteText ? doc.font(fonts.sans).fontSize(7).heightOfString(customNoteText, { width: 214 }) + 2 : 0;
    const rowH = Math.max(32, Math.ceil(nameH + 14 + noteH + 10));

    // Page break if row won't fit comfortably
    if (tableY + rowH > pageH - 180) {
      doc.addPage();
      doc.rect(0, 0, pageW, 6).fill(accentColor);
      tableY = 36;
      tableY += drawItemsTableHeader(doc, fonts, marginX, tableY, contentW, darkPrimary);
    }

    if (i % 2 === 1) {
      doc.rect(marginX, tableY, contentW, rowH).fill(softTint);
    }

    doc.strokeColor(borderColor).lineWidth(0.5)
       .moveTo(marginX, tableY + rowH)
       .lineTo(marginX + contentW, tableY + rowH)
       .stroke();

    // Vertical subtle row border box left & right
    doc.strokeColor(borderColor).lineWidth(0.5)
       .moveTo(marginX, tableY).lineTo(marginX, tableY + rowH).stroke()
       .moveTo(marginX + contentW, tableY).lineTo(marginX + contentW, tableY + rowH).stroke();

    const textStartY = tableY + 7;

    doc.fillColor(mutedText)
       .font(fonts.sansBold)
       .fontSize(8)
       .text(String(i + 1), marginX + 6, textStartY + 2, { width: 22, align: 'center' });

    doc.fillColor(darkPrimary)
       .font(fonts.sansBold)
       .fontSize(8.5)
       .text(itemName, marginX + 34, textStartY, { width: 214 });

    doc.fillColor(mutedText)
       .font(fonts.sans)
       .fontSize(7.2)
       .text(variantSpec, marginX + 34, textStartY + nameH + 2, { width: 214 });

    if (customNoteText) {
      doc.fillColor(accentColor)
         .font(fonts.sans)
         .fontSize(7)
         .text(customNoteText, marginX + 34, textStartY + nameH + 12, { width: 214 });
    }

    doc.fillColor(mutedText)
       .font(fonts.sans)
       .fontSize(7.5)
       .text(skuText, marginX + 252, textStartY + 2, { width: 70, ellipsis: true });

    doc.fillColor(darkPrimary)
       .font(fonts.sansBold)
       .fontSize(8.5)
       .text(String(item.quantity), marginX + 324, textStartY + 2, { width: 38, align: 'center' });

    doc.fillColor(bodyText)
       .font(fonts.sans)
       .fontSize(8.2)
       .text(formatINR(item.unit_price), marginX + 366, textStartY + 2, { width: 70, align: 'right' });

    doc.fillColor(darkPrimary)
       .font(fonts.sansBold)
       .fontSize(8.5)
       .text(formatINR(item.subtotal), marginX + 440, textStartY + 2, { width: 74, align: 'right' });

    tableY += rowH;
  }

  // Table Bottom Summary Strip
  doc.rect(marginX, tableY, contentW, 20).fillAndStroke(headerStripBg, borderColor);
  doc.fillColor(darkPrimary)
     .font(fonts.sansBold)
     .fontSize(7.5)
     .text(`TOTAL ITEMS: ${items.length}   •   TOTAL QUANTITY: ${totalUnits} UNIT${totalUnits === 1 ? '' : 'S'}`, marginX + 12, tableY + 6);
  tableY += 20;

  // ==========================================================
  // 5. FINANCIAL SUMMARY, AMOUNT IN WORDS & VERIFICATION QR
  // ==========================================================
  let postTableY = tableY + 16;
  if (postTableY > pageH - 255) {
    doc.addPage();
    doc.rect(0, 0, pageW, 6).fill(accentColor);
    postTableY = 40;
  }

  const leftBlockW = 285;
  const rightSummaryW = 222;
  const rightSummaryX = marginX + contentW - rightSummaryW;

  // Left Column: Amount in Words + QR Verification Badge
  const wordsText = numberToIndianWords(order.final_amount);
  doc.roundedRect(marginX, postTableY, leftBlockW, 44, 6).fillAndStroke(softTint, borderColor);
  doc.fillColor(accentColor)
     .font(fonts.sansBold)
     .fontSize(7)
     .text('AMOUNT CHARGEABLE (IN WORDS)', marginX + 10, postTableY + 7);
  doc.fillColor(darkPrimary)
     .font(fonts.sansBold)
     .fontSize(8.5)
     .text(wordsText, marginX + 10, postTableY + 19, { width: leftBlockW - 20 });

  // QR Verification Box below Amount in Words
  const qrBoxY = postTableY + 52;
  if (qrBuffer) {
    doc.roundedRect(marginX, qrBoxY, leftBlockW, 56, 6).fillAndStroke('#FFFFFF', borderColor);
    doc.image(qrBuffer, marginX + 8, qrBoxY + 6, { width: 44, height: 44 });
    doc.fillColor(darkPrimary)
       .font(fonts.sansBold)
       .fontSize(8)
       .text('DIGITAL INVOICE VERIFICATION', marginX + 60, qrBoxY + 11);
    doc.fillColor(mutedText)
       .font(fonts.sans)
       .fontSize(7.2)
       .text(`Order Ref: ${safeText(order.order_number)}`, marginX + 60, qrBoxY + 23)
       .text('Scan with any QR scanner to verify invoice details.', marginX + 60, qrBoxY + 35, { width: leftBlockW - 70 });
  }

  // Right Column: Totals Summary Card (No Discount Line Shown)
  const delivCharges = Number(order.delivery_charges || 0);
  const summaryBoxH = 108;
  doc.roundedRect(rightSummaryX, postTableY, rightSummaryW, summaryBoxH, 6).fillAndStroke('#FFFFFF', borderColor);

  let sy = postTableY + 12;
  // Subtotal row
  doc.fillColor(mutedText).font(fonts.sans).fontSize(8.5)
     .text('Subtotal', rightSummaryX + 14, sy);
  doc.fillColor(darkPrimary).font(fonts.sansBold).fontSize(8.5)
     .text(formatINR(order.subtotal), rightSummaryX + 90, sy, { width: rightSummaryW - 104, align: 'right' });

  sy += 20;
  // Delivery Charges row
  doc.fillColor(mutedText).font(fonts.sans).fontSize(8.5)
     .text('Delivery Charges', rightSummaryX + 14, sy);
  doc.fillColor(delivCharges > 0 ? darkPrimary : '#047857').font(fonts.sansBold).fontSize(8.5)
     .text(delivCharges > 0 ? formatINR(delivCharges) : 'FREE', rightSummaryX + 90, sy, { width: rightSummaryW - 104, align: 'right' });

  sy += 18;
  // Tax row (inclusive note)
  doc.fillColor(mutedText).font(fonts.sans).fontSize(8)
     .text('Taxes & Handling', rightSummaryX + 14, sy);
  doc.fillColor(mutedText).font(fonts.sans).fontSize(8)
     .text('Included', rightSummaryX + 90, sy, { width: rightSummaryW - 104, align: 'right' });

  // Grand Total Pill inside Bottom of Summary Box
  const totalBarY = postTableY + summaryBoxH - 34;
  doc.roundedRect(rightSummaryX, totalBarY, rightSummaryW, 34, 6).fill(darkPrimary);
  doc.rect(rightSummaryX, totalBarY, rightSummaryW, 6).fill(darkPrimary); // blend top corners cleanly

  doc.fillColor('#E2E8F0').font(fonts.sansBold).fontSize(8.5)
     .text('GRAND TOTAL', rightSummaryX + 14, totalBarY + 12);
  doc.fillColor('#FFFFFF').font(fonts.sansBold).fontSize(11.5)
     .text(formatINR(order.final_amount), rightSummaryX + 86, totalBarY + 10, { width: rightSummaryW - 100, align: 'right' });

  // ==========================================================
  // 6. EXECUTIVE FOOTER (Terms & Conditions + Authorized Signatory)
  // ==========================================================
  const footerBaseY = Math.max(postTableY + 122, pageH - 126);

  doc.strokeColor(borderColor).lineWidth(0.75)
     .moveTo(marginX, footerBaseY)
     .lineTo(marginX + contentW, footerBaseY)
     .stroke();

  // Left: Terms & Conditions
  const termsY = footerBaseY + 10;
  doc.fillColor(darkPrimary)
     .font(fonts.sansBold)
     .fontSize(7.5)
     .text('TERMS & CONDITIONS', marginX, termsY);

  doc.fillColor(mutedText)
     .font(fonts.sans)
     .fontSize(6.8)
     .text('1. Customized & personalized products are non-returnable unless damaged in transit.', marginX, termsY + 12, { width: 315 })
     .text('2. An uncut parcel opening video within 24 hrs of delivery is mandatory for damage claims.', marginX, termsY + 22, { width: 315 })
     .text('3. All disputes are subject to Coimbatore, Tamil Nadu jurisdiction only.', marginX, termsY + 32, { width: 315 });

  // Right: Authorized Signatory Box
  const signW = 175;
  const signX = marginX + contentW - signW;
  doc.fillColor(darkPrimary)
     .font(fonts.sansBold)
     .fontSize(7.5)
     .text(`For ${safeText(order.brand_name)}`, signX, termsY, { width: signW, align: 'right' });

  doc.strokeColor(borderColor).lineWidth(0.75)
     .moveTo(signX + 35, termsY + 32)
     .lineTo(signX + signW, termsY + 32)
     .stroke();

  doc.fillColor(mutedText)
     .font(fonts.sans)
     .fontSize(7)
     .text('Authorized Signatory', signX, termsY + 36, { width: signW, align: 'right' });

  // Bottom Page Attribution Strip
  const bottomStripY = footerBaseY + 58;
  doc.roundedRect(marginX, bottomStripY, contentW, 20, 4).fill(softTint);
  doc.fillColor(mutedText)
     .font(fonts.sans)
     .fontSize(7)
     .text(
       `Computer-generated official invoice • Support: +91 ${sellerPhone} • ${sellerIg} • Thank you for shopping with ${safeText(order.brand_name)}!`,
       marginX + 8,
       bottomStripY + 6,
       { width: contentW - 16, align: 'center', lineBreak: false }
     );

  doc.end();

  await new Promise((resolve) => writeStream.on('finish', resolve));

  await query('UPDATE invoices SET pdf_path = ? WHERE invoice_number = ?', [`/uploads/invoices/${filename}`, invoiceNumber]);

  return {
    invoiceNumber,
    filePath,
    url: `/uploads/invoices/${filename}`
  };
}

/**
 * Generate Standalone Printable Thank You Card PDF (Compact Postcard Format)
 */
export async function generateThankYouCardPdf(orderId) {
  const order = await getOne(
    `SELECT o.*, c.full_name as customer_name, c.phone as customer_phone, 
            b.code as brand_code, b.name as brand_name, b.tagline as brand_tagline, 
            b.phone as brand_phone, b.instagram_handle, b.instagram_url
     FROM orders o
     JOIN customers c ON o.customer_id = c.id
     JOIN brands b ON o.brand_id = b.id
     WHERE o.id = ?`,
    [orderId]
  );

  if (!order) {
    throw new Error('Order not found for Thank You Card generation.');
  }

  const cardFilename = `TYC-${order.order_number}.pdf`;
  const filePath = path.join(cardsDir, cardFilename);
  const writeStream = fs.createWriteStream(filePath);

  // Compact Postcard Size: 520 x 265 pt
  const doc = new PDFDocument({
    size: [520, 265],
    margin: 15
  });

  doc.pipe(writeStream);

  const fonts = setupFonts(doc);
  const margin = 15;
  const cardW = 520 - margin * 2;
  const cardH = 265 - margin * 2;

  await renderThankYouCard(doc, fonts, order, margin, margin, cardW, cardH);

  doc.end();

  await new Promise((resolve) => writeStream.on('finish', resolve));

  return {
    cardFilename,
    filePath,
    url: `/uploads/cards/${cardFilename}`
  };
}
