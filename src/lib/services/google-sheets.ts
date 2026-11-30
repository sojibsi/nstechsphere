import { Order } from '@/types';
import { db } from '@/lib/store/local-db';

export interface GoogleSheetOrderPayload {
  action?: 'order' | 'ping';
  isTest?: boolean;
  store: string;
  sheetName: string;
  orderNumber: string;
  dateTime: string;
  customerName: string;
  phoneNumber: string;
  phone?: string;
  district: string;
  fullAddress: string;
  orderedItems: string;
  products?: string;
  subtotal: number;
  deliveryFee: number;
  deliveryCharge?: number;
  grandTotal: number;
  paymentMethod: string;
  status: string;
  orderStatus?: string;
  customerNotes: string;
  orderNotes?: string;
  deliveryStatus: string;
}

/**
 * Format Bangladesh local time: "DD/MM/YYYY, hh:mm A"
 */
export function formatDhakaDateTime(isoString?: string): string {
  try {
    const date = isoString ? new Date(isoString) : new Date();
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Dhaka',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  } catch {
    return new Date().toLocaleString();
  }
}

/**
 * Formats order items into a clean human-readable string:
 * "iPhone 16 Pro Max (256GB - Desert Titanium) x 1 | AirPods Pro 2 x 2"
 */
export function formatOrderedItems(order: Order): string {
  if (!order.items || order.items.length === 0) return 'No items recorded';
  return order.items
    .map((item) => {
      const variantStr = item.variant_name ? ` (${item.variant_name})` : '';
      return `${item.product_name}${variantStr} x ${item.quantity}`;
    })
    .join(' | ');
}

/**
 * Formats full address including area and division
 */
export function formatFullAddress(order: Order): string {
  const parts = [
    order.full_address,
    order.area,
    order.district,
    order.division,
  ].filter(Boolean);
  return parts.join(', ');
}

/**
 * Builds the payload matching the exact 14 columns of the Google Sheet:
 * 1. Order Number
 * 2. Date & Time
 * 3. Customer Name
 * 4. Phone Number
 * 5. District
 * 6. Full Address
 * 7. Ordered Items
 * 8. Subtotal (Tk)
 * 9. Delivery Fee (Tk)
 * 10. Grand Total (Tk)
 * 11. Payment Method
 * 12. Status
 * 13. Customer Notes
 * 14. Delivery Status
 */
export function buildGoogleSheetPayload(
  order: Order,
  customSheetName?: string
): GoogleSheetOrderPayload {
  const settings = db.getSettings();
  const targetSheet =
    customSheetName ||
    settings.google_sheets?.sheet_name ||
    'NS TechSphere Order Management';

  let paymentLabel = 'Cash on Delivery (COD)';
  if (order.payment_method === 'bkash') paymentLabel = 'bKash';
  else if (order.payment_method === 'nagad') paymentLabel = 'Nagad';
  else if (order.payment_method === 'sslcommerz') paymentLabel = 'Online Payment';

  const itemsStr = formatOrderedItems(order);

  return {
    action: 'order',
    isTest: false,
    store: 'NS TechSphere',
    sheetName: targetSheet,
    orderNumber: order.order_number,
    dateTime: formatDhakaDateTime(order.created_at),
    customerName: order.customer_name,
    phoneNumber: order.customer_phone,
    phone: order.customer_phone,
    district: order.district,
    fullAddress: formatFullAddress(order),
    orderedItems: itemsStr,
    products: itemsStr,
    subtotal: order.subtotal,
    deliveryFee: order.shipping_charge,
    deliveryCharge: order.shipping_charge,
    grandTotal: order.grand_total,
    paymentMethod: paymentLabel,
    status: order.order_status.toUpperCase(),
    orderStatus: order.order_status.toUpperCase(),
    customerNotes: order.order_notes || '',
    orderNotes: order.order_notes || '',
    deliveryStatus: 'Pending',
  };
}

/**
 * Sends order payload to the configured Google Apps Script Webhook URL
 */
export async function syncOrderToGoogleSheet(
  order: Order,
  options?: { webhookUrl?: string; sheetName?: string }
): Promise<{ success: boolean; message: string; row?: number }> {
  const settings = db.getSettings();
  const webhookUrl = options?.webhookUrl || settings.google_sheets?.webhook_url;

  if (!webhookUrl || !webhookUrl.trim()) {
    return {
      success: false,
      message: 'Google Apps Script Webhook URL is not configured in settings',
    };
  }

  const payload = buildGoogleSheetPayload(order, options?.sheetName);

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000); // 12-second timeout

    const res = await fetch(webhookUrl.trim(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      redirect: 'follow', // Essential for Google Apps Script 302 redirects
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      return {
        success: false,
        message: `Google Apps Script returned HTTP error status ${res.status}`,
      };
    }

    const data = await res.json().catch(() => null);

    if (data && data.status === 'error') {
      return {
        success: false,
        message: data.message || 'Apps script reported an error processing order',
      };
    }

    return {
      success: true,
      message: data?.message || `Successfully synced order #${order.order_number} to Google Sheet`,
      row: data?.row,
    };
  } catch (error: any) {
    const msg = error?.name === 'AbortError'
      ? 'Request timed out after 12 seconds'
      : (error?.message || 'Network error communicating with Google Apps Script');
    return {
      success: false,
      message: `Failed to sync to Google Sheet: ${msg}`,
    };
  }
}

/**
 * Tests connection to Google Apps Script Webhook
 */
export async function testGoogleSheetsWebhook(
  webhookUrl: string,
  sheetName?: string
): Promise<{ success: boolean; message: string }> {
  if (!webhookUrl || !webhookUrl.trim()) {
    return {
      success: false,
      message: 'Please enter a valid Google Apps Script Webhook URL',
    };
  }

  const pingPayload = {
    action: 'ping',
    isTest: true,
    store: 'NS TechSphere',
    sheetName: sheetName || 'NS TechSphere Order Management',
    timestamp: new Date().toISOString(),
  };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const res = await fetch(webhookUrl.trim(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(pingPayload),
      redirect: 'follow',
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      return {
        success: false,
        message: `HTTP ${res.status}: Webhook returned error. Make sure 'Who has access' is set to 'Anyone'.`,
      };
    }

    const data = await res.json().catch(() => null);
    if (data?.status === 'error') {
      return {
        success: false,
        message: data.message || 'Apps Script returned an error response.',
      };
    }

    return {
      success: true,
      message: data?.message || 'Connection successful! Webhook is ready to receive orders.',
    };
  } catch (err: any) {
    const msg = err?.name === 'AbortError'
      ? 'Connection timed out. Check the Webhook URL.'
      : (err?.message || 'Network error');
    return {
      success: false,
      message: `Connection failed: ${msg}`,
    };
  }
}

/**
 * Complete, production-ready Google Apps Script Code
 * Styled exactly like the user's "CN Oreder Management" sheet with dark green luxury header
 * and automatic tab creation for "NS TechSphere Order Management".
 */
export const GOOGLE_APPS_SCRIPT_CODE = `/**
 * =========================================================================
 * NS TechSphere & Multi-Store Order Automation Apps Script
 * =========================================================================
 * Automatically captures incoming orders from NS TechSphere (and other stores)
 * and records them directly into the "NS TechSphere Order Management" tab.
 * 
 * SETUP INSTRUCTIONS:
 * 1. Open your Google Sheet (where "CN Oreder Management" already exists).
 * 2. Click "Extensions" > "Apps Script" from the top menu.
 * 3. Replace all existing code with this code (or update your doPost function) and click Save (💾).
 * 4. Click "Deploy" > "Manage deployments" (or "New deployment").
 *    - Type: Web app
 *    - Description: NS TechSphere Order Automation
 *    - Execute as: Me (your Google account)
 *    - Who has access: Anyone
 * 5. Click "Deploy", copy the generated Web App URL, and paste it in NS TechSphere Admin Settings!
 * =========================================================================
 */

function doPost(e) {
  var lock = LockService.getScriptLock();
  // Wait up to 30 seconds for other concurrent requests
  lock.tryLock(30000);

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return ContentService.createTextOutput(JSON.stringify({
        status: 'error',
        message: 'No payload data received'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    var data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    // 1. Check for Test Connection Ping
    if (data.action === 'ping' || data.isTest === true) {
      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        message: 'NS TechSphere Google Sheet Webhook connected successfully! Target Sheet: ' + (data.sheetName || 'NS TechSphere Order Management'),
        timestamp: new Date().toISOString()
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // 2. Multi-Store Smart Tab Resolver
    // Priority:
    // a. Explicit sheetName passed from caller (e.g. 'NS TechSphere Order Management')
    // b. Order Number prefix 'NS-' -> 'NS TechSphere Order Management'
    // c. Order Number prefix 'CN-' -> 'CN Oreder Management'
    // d. Default fallback to 'NS TechSphere Order Management'
    var targetSheetName = data.sheetName;
    if (!targetSheetName) {
      if (data.orderNumber && data.orderNumber.indexOf('CN') === 0) {
        targetSheetName = 'CN Oreder Management';
      } else {
        targetSheetName = 'NS TechSphere Order Management';
      }
    }

    var sheet = ss.getSheetByName(targetSheetName);

    // 3. Auto-Create Tab with Matching Dark Green Luxury Headers if not found
    if (!sheet) {
      sheet = ss.insertSheet(targetSheetName);
      
      var headers = [
        'Order Number',
        'Date & Time',
        'Customer Name',
        'Phone Number',
        'District',
        'Full Address',
        'Ordered Items',
        'Subtotal (Tk)',
        'Delivery Fee (Tk)',
        'Grand Total (Tk)',
        'Payment Method',
        'Status',
        'Customer Notes',
        'Delivery Status'
      ];
      
      sheet.appendRow(headers);

      // Header Styling (Matching CN Oreder Management luxury dark-green theme)
      var headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setBackground('#005c53'); // Elegant dark emerald green
      headerRange.setFontColor('#ffffff'); // White text
      headerRange.setFontWeight('bold');
      headerRange.setFontFamily('Arial');
      headerRange.setFontSize(10);
      headerRange.setHorizontalAlignment('center');
      headerRange.setVerticalAlignment('middle');
      sheet.setRowHeight(1, 36);
      sheet.setFrozenRows(1);

      // Setup Ideal Column Widths
      sheet.setColumnWidth(1, 150); // Order Number
      sheet.setColumnWidth(2, 160); // Date & Time
      sheet.setColumnWidth(3, 160); // Customer Name
      sheet.setColumnWidth(4, 130); // Phone Number
      sheet.setColumnWidth(5, 120); // District
      sheet.setColumnWidth(6, 280); // Full Address
      sheet.setColumnWidth(7, 280); // Ordered Items
      sheet.setColumnWidth(8, 110); // Subtotal (Tk)
      sheet.setColumnWidth(9, 110); // Delivery Fee (Tk)
      sheet.setColumnWidth(10, 120); // Grand Total (Tk)
      sheet.setColumnWidth(11, 140); // Payment Method
      sheet.setColumnWidth(12, 100); // Status
      sheet.setColumnWidth(13, 180); // Customer Notes
      sheet.setColumnWidth(14, 130); // Delivery Status
    }

    // 4. Construct Row Data (14 exact columns matching CN Oreder Management)
    // Prefix phone number with an apostrophe (') so Google Sheets never removes leading zeros!
    var phoneFormatted = data.phoneNumber ? ("'" + data.phoneNumber) : '';
    
    var rowData = [
      data.orderNumber || '',
      data.dateTime || Utilities.formatDate(new Date(), 'Asia/Dhaka', 'dd/MM/yyyy, hh:mm a'),
      data.customerName || '',
      phoneFormatted,
      data.district || '',
      data.fullAddress || '',
      data.orderedItems || '',
      Number(data.subtotal) || 0,
      Number(data.deliveryFee) || 0,
      Number(data.grandTotal) || 0,
      data.paymentMethod || 'Cash on Delivery (COD)',
      data.status || 'PENDING',
      data.customerNotes || '',
      data.deliveryStatus || 'Pending'
    ];

    sheet.appendRow(rowData);

    // 5. Format Newly Added Row
    var newRow = sheet.getLastRow();
    sheet.getRange(newRow, 1).setHorizontalAlignment('center'); // Order Number
    sheet.getRange(newRow, 2).setHorizontalAlignment('center'); // Date
    sheet.getRange(newRow, 4).setHorizontalAlignment('center'); // Phone
    sheet.getRange(newRow, 8, 1, 3).setNumberFormat('#,##0');    // Amounts with comma separator
    sheet.getRange(newRow, 11, 1, 4).setHorizontalAlignment('center'); // Status & Methods
    sheet.setRowHeight(newRow, 28);

    return ContentService.createTextOutput(JSON.stringify({
      status: 'success',
      message: 'Order recorded successfully in ' + targetSheetName,
      orderNumber: data.orderNumber,
      sheet: targetSheetName,
      row: newRow
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: 'online',
    service: 'NS TechSphere Google Sheets Automation Webhook',
    timestamp: new Date().toISOString()
  })).setMimeType(ContentService.MimeType.JSON);
}
`;
