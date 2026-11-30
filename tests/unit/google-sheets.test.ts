import { describe, it, expect } from 'vitest';
import {
  formatDhakaDateTime,
  formatOrderedItems,
  formatFullAddress,
  buildGoogleSheetPayload,
} from '@/lib/services/google-sheets';
import { Order } from '@/types';

describe('Google Sheets Service', () => {
  const sampleOrder: Order = {
    id: 'ord-test-123',
    order_number: 'NS-20261130-9988',
    customer_name: 'Tanvir Ahmed',
    customer_email: 'tanvir@example.com',
    customer_phone: '01642603236',
    division: 'Dhaka',
    district: 'Dhaka',
    area: 'Dhanmondi',
    full_address: 'House 12, Road 4',
    order_notes: 'Please call before delivery',
    subtotal: 125000,
    discount: 5000,
    shipping_charge: 70,
    grand_total: 120070,
    order_status: 'pending',
    payment_status: 'unpaid',
    payment_method: 'cod',
    created_at: '2026-11-30T10:30:00.000Z',
    items: [
      {
        id: 'oi-1',
        order_id: 'ord-test-123',
        product_id: 'prod-iphone-16',
        product_name: 'iPhone 16 Pro Max',
        variant_name: '256GB - Desert Titanium',
        sku: 'IPH-16-DESERT',
        unit_price: 125000,
        quantity: 1,
        total_price: 125000,
      },
    ],
  };

  it('formats ordered items with variant and quantity', () => {
    const formatted = formatOrderedItems(sampleOrder);
    expect(formatted).toBe('iPhone 16 Pro Max (256GB - Desert Titanium) x 1');
  });

  it('formats full address with area, district and division', () => {
    const address = formatFullAddress(sampleOrder);
    expect(address).toBe('House 12, Road 4, Dhanmondi, Dhaka, Dhaka');
  });

  it('formats Dhaka date and time cleanly', () => {
    const dt = formatDhakaDateTime(sampleOrder.created_at);
    expect(dt).toBeTruthy();
    expect(typeof dt).toBe('string');
  });

  it('builds payload matching the 14 columns of the Google Sheet', () => {
    const payload = buildGoogleSheetPayload(sampleOrder);
    expect(payload.orderNumber).toBe('NS-20261130-9988');
    expect(payload.customerName).toBe('Tanvir Ahmed');
    expect(payload.phoneNumber).toBe('01642603236');
    expect(payload.district).toBe('Dhaka');
    expect(payload.subtotal).toBe(125000);
    expect(payload.deliveryFee).toBe(70);
    expect(payload.grandTotal).toBe(120070);
    expect(payload.paymentMethod).toBe('Cash on Delivery (COD)');
    expect(payload.customerNotes).toBe('Please call before delivery');
    expect(payload.sheetName).toBe('NS TechSphere Order Management');
    expect(payload.deliveryStatus).toBe('Pending');
  });
});
