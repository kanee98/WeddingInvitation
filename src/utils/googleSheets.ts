import type { EventConfig, RsvpSubmission } from '../types/event';

/**
 * Ready-to-paste Google Apps Script that turns any Google Sheet into a live,
 * client-ready RSVP database with an automatic Summary Dashboard tab.
 */
export const GOOGLE_APPS_SCRIPT_CODE = `/**
 * ============================================================================
 * INVITATION STUDIO — GOOGLE SHEETS LIVE RSVP RECEIVER
 * ============================================================================
 * HOW TO ATTACH TO ANY CLIENT GOOGLE SHEET (60 SECONDS):
 * 1. Create a new Google Sheet & name it (e.g. "Elena & Julian — Wedding RSVPs").
 * 2. Click Extensions -> Apps Script, replace any code with this entire file, and click Save.
 * 3. Click "Deploy" -> "New deployment" -> Select type: "Web app".
 *    - Execute as: "Me"
 *    - Who has access: "Anyone"
 * 4. Click Deploy, authorize once, and copy the "Web app URL" (ends in /exec).
 * 5. Paste that Web app URL into your Hidden Studio (#/studio -> RSVP & Sheet).
 * 6. Share the Google Sheet itself ("Share" -> Anyone with link can View) with your client!
 */

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var data = JSON.parse(raw);
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    // 1. Ensure "RSVP Responses" sheet exists and is formatted
    var sheet = ss.getSheetByName('RSVP Responses');
    if (!sheet) {
      sheet = ss.insertSheet('RSVP Responses', 0);
      var headers = [
        'Timestamp',
        'Event',
        'Guest / Family Name',
        'Response',
        'Party Count',
        'Phone / WhatsApp',
        'Email',
        'Meal Selection',
        'Dietary Notes',
        'Song Request',
        'Personal Message / Wishes'
      ];
      sheet.appendRow(headers);
      var headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setFontWeight('bold')
                 .setBackground('#1F1B16')
                 .setFontColor('#FAF7F2');
      sheet.setFrozenRows(1);
      sheet.setColumnWidths(1, headers.length, 165);
    }

    // 2. Ensure client-friendly "Summary Dashboard" sheet exists
    var summary = ss.getSheetByName('Summary Dashboard');
    if (!summary) {
      summary = ss.insertSheet('Summary Dashboard', 1);
      summary.getRange('A1:B1').merge().setValue('LIVE RSVP SUMMARY')
             .setFontWeight('bold').setFontSize(13)
             .setBackground('#9C7A4C').setFontColor('#FFFFFF');
      summary.getRange('A3:B7').setValues([
        ['Total RSVPs Received', '=COUNTA(\\'RSVP Responses\\'!C2:C)'],
        ['Joyfully Attending (Parties)', '=COUNTIF(\\'RSVP Responses\\'!D2:D, "Joyfully Attending")'],
        ['Total Confirmed Guests (Headcount)', '=SUM(\\'RSVP Responses\\'!E2:E)'],
        ['Regretfully Declined', '=COUNTIF(\\'RSVP Responses\\'!D2:D, "Regretfully Declining")'],
        ['Last Updated', '=NOW()']
      ]);
      summary.getRange('A3:A7').setFontWeight('bold');
      summary.setColumnWidth(1, 260);
      summary.setColumnWidth(2, 160);
    }

    // 3. Append the guest confirmation row
    var statusLabel = data.attending === 'yes' ? 'Joyfully Attending' : 'Regretfully Declining';
    sheet.appendRow([
      new Date(),
      data.eventTitle || '',
      data.fullName || '',
      statusLabel,
      data.attending === 'yes' ? Number(data.guestCount || 1) : 0,
      data.phone || '',
      data.email || '',
      data.attending === 'yes' ? (data.mealPreference || '') : '—',
      data.attending === 'yes' ? (data.dietaryNotes || '') : '—',
      data.attending === 'yes' ? (data.songRequest || '') : '—',
      data.message || ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, service: 'Invitation Studio RSVP Endpoint Active' }))
    .setMimeType(ContentService.MimeType.JSON);
}
`;

export interface RsvpDeliveryResult {
  deliveredToSheet: boolean;
  deliveredToWebhook: boolean;
}

/**
 * Submits an RSVP record to:
 * 1) Google Sheets (via Google Apps Script Web App URL using CORS-safe text/plain POST)
 * 2) Optional secondary Webhook / Formspree URL
 */
export async function submitRsvpToDestinations(
  config: EventConfig,
  record: RsvpSubmission,
  isTestPing = false
): Promise<RsvpDeliveryResult> {
  const payload = {
    eventTitle: config.meta.pageTitle,
    eventType: config.eventType,
    isTest: isTestPing,
    ...record,
  };

  let deliveredToSheet = false;
  let deliveredToWebhook = false;

  const sheetEndpoint = config.rsvp.googleSheetWebAppUrl?.trim();
  if (sheetEndpoint) {
    // Google Apps Script Web Apps require text/plain to avoid CORS preflight blocks
    // and redirect with 302 to script.googleusercontent.com.
    try {
      const res = await fetch(sheetEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok && res.type !== 'opaque') {
        throw new Error(`Google Sheet endpoint returned status ${res.status}`);
      }
      deliveredToSheet = true;
    } catch {
      // Fallback to no-cors opaque delivery for strict browser privacy configurations
      await fetch(sheetEndpoint, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
      });
      deliveredToSheet = true;
    }
  }

  const webhookEndpoint = config.rsvp.webhookUrl?.trim();
  if (webhookEndpoint) {
    const response = await fetch(webhookEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error(`Webhook endpoint returned status ${response.status}`);
    }
    deliveredToWebhook = true;
  }

  return { deliveredToSheet, deliveredToWebhook };
}

