import { NextResponse } from 'next/server';
import { testGoogleSheetsWebhook } from '@/lib/services/google-sheets';

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const { webhookUrl, sheetName } = json;

    if (!webhookUrl || typeof webhookUrl !== 'string') {
      return NextResponse.json(
        { success: false, message: 'Google Apps Script Webhook URL is required' },
        { status: 400 }
      );
    }

    const result = await testGoogleSheetsWebhook(webhookUrl, sheetName);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || 'Server error while testing webhook' },
      { status: 500 }
    );
  }
}
