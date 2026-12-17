/**
 * Artiqon: copy every new website order into a Google Sheet and email you.
 * Free (Google account limits apply). Setup is in ADMIN-GUIDE.md ("Orders into Google Sheets").
 *
 * 1. Create a Google Sheet (any name). Extensions → Apps Script → paste this file → Save.
 * 2. Deploy → New deployment → type "Web app" → Execute as: Me → Who has access: Anyone → Deploy → authorise.
 * 3. Copy the web-app URL and paste it in your site: /admin → Settings → "Google Sheet link".
 * Download the sheet as Excel any time: File → Download → Microsoft Excel.
 */
const OWNER_EMAIL = "artiqon@gmail.com";
const SHEET_NAME = "Orders";
const HEADERS = ["Order no", "Date", "Status", "Name", "Phone", "Email", "Address", "City", "State", "Pincode", "Items & personalisation",
  "Subtotal", "Discount", "Coupon", "Shipping", "Total", "Payment", "Paid online?", "Note"];

function doGet() {
  return text_("Artiqon orders endpoint is running.");
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(15000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (!d.orderNo || !d.customer || !d.customer.name || !Array.isArray(d.items) || d.items.length === 0 || d.items.length > 30) return text_("ignored");

    const sheet = getSheet_();
    const last = sheet.getLastRow();
    if (last > 1 && sheet.getRange(2, 1, last - 1, 1).getValues().flat().indexOf(d.orderNo) !== -1) return text_("duplicate");

    const c = d.customer;
    const items = d.items.map(function (i) {
      let line = i.name + (i.variant ? " (" + i.variant + ")" : "") + " x" + i.qty + " @ Rs." + i.price;
      if (i.custom) {
        line += " [" + Object.keys(i.custom).filter(function (k) { return i.custom[k]; }).map(function (k) { return k + ": " + i.custom[k]; }).join("; ") + "]";
      }
      return line;
    }).join("\n");

    sheet.appendRow([
      d.orderNo, new Date(d.createdAt || Date.now()), "New", c.name, c.phone, c.email || "", c.address, c.city, c.state, c.pincode,
      items, d.subtotal, d.discount || 0, d.coupon || "", d.shipping || 0, d.total, d.paymentMethod, d.paid ? "Yes" : "No", d.note || "",
    ].map(safe_));

    MailApp.sendEmail({
      to: OWNER_EMAIL,
      subject: "New Artiqon order " + d.orderNo + " (Rs." + d.total + ")",
      body: "Order " + d.orderNo + "\n\n" + c.name + " · " + c.phone + "\n" + c.address + ", " + c.city + ", " + c.state + " " + c.pincode +
        "\n\n" + items + "\n\nTotal: Rs." + d.total + " · Payment: " + d.paymentMethod + (d.paid ? " (paid online)" : "") +
        (d.note ? "\n\nNote: " + d.note : "") + "\n\nManage it in /admin on your website.",
    });
    return text_("ok");
  } catch (err) {
    return text_("error");
  } finally {
    lock.releaseLock();
  }
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#1D1815").setFontColor("#FFFFFF");
    sh.setFrozenRows(1);
  }
  return sh;
}

// stop spreadsheet formula injection from customer-typed text
function safe_(v) {
  return typeof v === "string" && /^[=+\-@]/.test(v) ? "'" + v : v;
}

function text_(s) {
  return ContentService.createTextOutput(s);
}
