/**
 * Reusable WhatsApp Book Order Modal (Phase 02)
 * Collects customer name, contact number, selected book, quantity, delivery address, and city.
 * Generates a formatted WhatsApp message to 0742663484 — no fake payment processing.
 */

import { BRAND, INITIAL_BOOKS } from '../data/siteData.js';
import { formatLkr } from '../utils/media.js';
import { closeModal, escapeHtml, openModal, showToast } from '../utils/ui.js';

export function buildBookOrderWhatsAppMessage({
  customerName,
  contactNumber,
  bookName,
  quantity,
  unitPriceLkr,
  deliveryAddress,
  city,
}) {
  const total = Number(unitPriceLkr) * Number(quantity);
  return [
    'IWA Learning Books — New Book Order',
    '-----------------------------------',
    `Book: ${bookName}`,
    `Quantity: ${quantity}`,
    `Unit Price: ${formatLkr(unitPriceLkr)}`,
    `Total Price: ${formatLkr(total)}`,
    '-----------------------------------',
    `Customer Name: ${customerName}`,
    `Contact Number: ${contactNumber}`,
    `Delivery Address: ${deliveryAddress}`,
    `City: ${city}`,
  ].join('\n');
}

export function openBookOrderModal(selectedBook = INITIAL_BOOKS[0], initialQuantity = 1) {
  const safeQty = Math.max(1, Math.min(20, Number(initialQuantity) || 1));
  const defaultBook = selectedBook || INITIAL_BOOKS[0];

  const bookOptions = INITIAL_BOOKS.map(
    (b) => `
      <option value="${escapeHtml(b.id)}" ${b.id === defaultBook.id ? 'selected' : ''}>
        ${escapeHtml(b.name)} (${formatLkr(b.priceLkr)})
      </option>
    `
  ).join('');

  openModal({
    title: 'Order IWA Learning Book via WhatsApp',
    bodyHtml: `
      <p style="font-size:0.86rem;color:var(--iwa-text-secondary);margin-bottom:1.1rem;">
        Fill in your delivery details below. Clicking <strong>Confirm Order on WhatsApp</strong> will open WhatsApp with your formatted order summary for <strong>${BRAND.phone}</strong>.
      </p>

      <form id="iwa-book-order-form" novalidate>
        <div class="form-group">
          <label class="form-label" for="ord-book">Selected Book <span class="required">*</span></label>
          <select class="form-control" id="ord-book" name="bookId" required>
            ${bookOptions}
          </select>
        </div>

        <div class="grid grid-2" style="gap:0.85rem;">
          <div class="form-group">
            <label class="form-label" for="ord-qty">Quantity <span class="required">*</span></label>
            <input class="form-control" id="ord-qty" name="quantity" type="number" min="1" max="20" value="${safeQty}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Total Price</label>
            <div
              id="ord-total-display"
              class="form-control"
              style="font-weight:700;color:var(--iwa-navy-800);background:var(--iwa-navy-50);"
            >
              ${formatLkr(defaultBook.priceLkr * safeQty)}
            </div>
          </div>
        </div>

        <div class="grid grid-2" style="gap:0.85rem;">
          <div class="form-group">
            <label class="form-label" for="ord-name">Customer / Student Name <span class="required">*</span></label>
            <input class="form-control" id="ord-name" name="customerName" type="text" placeholder="Full name" required />
            <span class="form-error" data-err="customerName"></span>
          </div>
          <div class="form-group">
            <label class="form-label" for="ord-phone">Contact Number <span class="required">*</span></label>
            <input class="form-control" id="ord-phone" name="contactNumber" type="tel" placeholder="07X XXX XXXX" required />
            <span class="form-error" data-err="contactNumber"></span>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="ord-address">Delivery Address <span class="required">*</span></label>
          <textarea class="form-control" id="ord-address" name="deliveryAddress" rows="2" placeholder="House No, Street Name, Area" required></textarea>
          <span class="form-error" data-err="deliveryAddress"></span>
        </div>

        <div class="form-group">
          <label class="form-label" for="ord-city">City <span class="required">*</span></label>
          <input class="form-control" id="ord-city" name="city" type="text" placeholder="Your city / district" required />
          <span class="form-error" data-err="city"></span>
        </div>

        <button type="submit" class="btn btn-accent btn-block">
          <i class="fa-brands fa-whatsapp"></i> Confirm Order on WhatsApp
        </button>
      </form>
    `,
    onMount(backdrop) {
      const form = backdrop.querySelector('#iwa-book-order-form');
      const bookSelect = backdrop.querySelector('#ord-book');
      const qtyInput = backdrop.querySelector('#ord-qty');
      const totalEl = backdrop.querySelector('#ord-total-display');

      const syncTotal = () => {
        const chosen = INITIAL_BOOKS.find((b) => b.id === bookSelect.value) || defaultBook;
        const qty = Math.max(1, Math.min(20, parseInt(qtyInput.value, 10) || 1));
        totalEl.textContent = formatLkr(chosen.priceLkr * qty);
      };

      bookSelect?.addEventListener('change', syncTotal);
      qtyInput?.addEventListener('input', syncTotal);

      form?.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = new FormData(form);
        const book = INITIAL_BOOKS.find((b) => b.id === data.get('bookId')) || defaultBook;
        const quantity = Math.max(1, Math.min(20, parseInt(String(data.get('quantity')), 10) || 1));
        const customerName = String(data.get('customerName') || '').trim();
        const contactNumber = String(data.get('contactNumber') || '').trim();
        const deliveryAddress = String(data.get('deliveryAddress') || '').trim();
        const city = String(data.get('city') || '').trim();

        const errors = {};
        if (customerName.length < 2) errors.customerName = 'Please enter your full name.';
        if (!/^[0-9+\s-]{9,15}$/.test(contactNumber)) {
          errors.contactNumber = 'Enter a valid Sri Lankan contact number.';
        }
        if (deliveryAddress.length < 5) errors.deliveryAddress = 'Please enter a complete delivery address.';
        if (city.length < 2) errors.city = 'Please enter your city.';

        form.querySelectorAll('[data-err]').forEach((el) => {
          const field = el.getAttribute('data-err');
          el.textContent = errors[field] || '';
          const input = form.querySelector(`[name="${field}"]`);
          input?.classList.toggle('is-invalid', Boolean(errors[field]));
        });

        if (Object.keys(errors).length > 0) {
          showToast('Please fix the highlighted fields to complete your order.', 'warning');
          return;
        }

        const msg = buildBookOrderWhatsAppMessage({
          customerName,
          contactNumber,
          bookName: book.name,
          quantity,
          unitPriceLkr: book.priceLkr,
          deliveryAddress,
          city,
        });

        const waUrl = `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(msg)}`;
        window.open(waUrl, '_blank', 'noopener,noreferrer');
        closeModal();
        showToast(`WhatsApp order prepared for ${quantity} × ${book.name}.`, 'success');
      });
    },
  });
}
