import { describe, it, expect } from 'vitest';
import { db } from '@/lib/store/local-db';

describe('Local Database & Business Logic Engine', () => {
  it('retrieves published products catalog', () => {
    const products = db.getProducts();
    expect(products.length).toBeGreaterThan(0);
    expect(products[0]).toHaveProperty('sku');
    expect(products[0]).toHaveProperty('regular_price');
  });

  it('searches products by brand, tag, SKU, and name', () => {
    const iphoneSearch = db.searchProducts('iPhone');
    expect(iphoneSearch.length).toBeGreaterThan(0);
    expect(iphoneSearch[0].slug).toContain('iphone');

    const skuSearch = db.searchProducts('APL-IP16PM-256');
    expect(skuSearch.length).toBe(1);

    const sonySearch = db.searchProducts('Sony');
    expect(sonySearch.length).toBeGreaterThan(0);
  });

  it('validates coupons and applies correct discount caps', () => {
    // WELCOME10: 10% off min ৳2,000 max ৳2,500
    const validResult = db.validateCoupon('WELCOME10', 5000);
    expect(validResult.valid).toBe(true);
    expect(validResult.discount).toBe(500);

    const cappedResult = db.validateCoupon('WELCOME10', 50000);
    expect(cappedResult.valid).toBe(true);
    expect(cappedResult.discount).toBe(2500); // capped at 2500

    const belowMinResult = db.validateCoupon('WELCOME10', 1000);
    expect(belowMinResult.valid).toBe(false);

    const invalidResult = db.validateCoupon('FAKE_CODE_2026', 10000);
    expect(invalidResult.valid).toBe(false);
  });

  it('updates website settings and maintains integrity', () => {
    const updated = db.updateSettings({
      general: {
        brand_name: 'Gadget & Gear BD',
        tagline: 'Authentic Flagship Tech',
        email: 'info@gadgetgear.com.bd',
        phone: '+880 9612 111 222',
        whatsapp: '+8801700000000',
        address: 'Dhaka, Bangladesh',
        currency: 'BDT',
        currency_symbol: '৳',
      },
    });

    expect(updated.general.brand_name).toBe('Gadget & Gear BD');
    expect(db.getSettings().general.brand_name).toBe('Gadget & Gear BD');

    // Restore default brand name for subsequent tests
    db.updateSettings({ general: { ...updated.general, brand_name: 'NS TechSphere' } });
  });

  it('supports visitor & official NS TechSphere reactions and replies on reviews', () => {
    const rev = db.addReview('prod-test-1', 'Kamrul Hasan', 5, 'Great grinder!');
    expect(rev.reactions?.like).toBe(0);
    expect(rev.replies).toEqual([]);

    // Visitor reaction +1
    const afterVisitorLike = db.toggleReviewReaction(rev.id, 'like', 1, false);
    expect(afterVisitorLike?.reactions?.like).toBe(1);
    expect(afterVisitorLike?.reactions?.admin_reactions).toEqual([]);

    // Official admin reaction toggle ON then OFF
    const afterAdminLove = db.toggleReviewReaction(rev.id, 'love', 1, true);
    expect(afterAdminLove?.reactions?.love).toBe(1);
    expect(afterAdminLove?.reactions?.admin_reactions).toContain('love');

    const afterAdminUnlove = db.toggleReviewReaction(rev.id, 'love', 1, true);
    expect(afterAdminUnlove?.reactions?.love).toBe(0);
    expect(afterAdminUnlove?.reactions?.admin_reactions).not.toContain('love');

    // Customer reply shows customer name
    const afterCustomerReply = db.addReviewReply(rev.id, 'Tanvir Ahmed', 'Ami o nichi, khub valo!', false);
    expect(afterCustomerReply?.replies?.length).toBe(1);
    expect(afterCustomerReply?.replies?.[0].author_name).toBe('Tanvir Ahmed');
    expect(afterCustomerReply?.replies?.[0].is_admin).toBe(false);

    // Official Admin reply always posts as NS TechSphere
    const afterAdminReply = db.addReviewReply(rev.id, 'ignored-name', 'Dhonnobad apnar review er jonno!', true);
    expect(afterAdminReply?.replies?.length).toBe(2);
    expect(afterAdminReply?.replies?.[1].author_name).toBe('NS TechSphere');
    expect(afterAdminReply?.replies?.[1].is_admin).toBe(true);

    // Admin can delete a reply
    const replyId = afterAdminReply!.replies![0].id;
    const afterDeleteReply = db.deleteReviewReply(rev.id, replyId);
    expect(afterDeleteReply?.replies?.length).toBe(1);

    // Token verification
    const validToken = Buffer.from(`admin@nstechsphere.store:${Date.now()}`).toString('base64');
    expect(db.verifyAdminToken(validToken)).toBe(true);
    expect(db.verifyAdminToken('invalid-token')).toBe(false);
  });
});
