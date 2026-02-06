import { Order, CartItem } from '../types';

export function printOrderReceipt(order: Partial<Order> & { items: CartItem[] }, title: string = "KEE'OL RESTAURANT ORDER") {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'absolute';
  iframe.style.width = '0px';
  iframe.style.height = '0px';
  iframe.style.border = 'none';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document || iframe.contentDocument;
  if (!doc) return;

  const orderId = order.id || 'TEMP-' + Math.floor(1000 + Math.random() * 9000);
  const dateStr = order.createdAt ? new Date(order.createdAt).toLocaleString() : new Date().toLocaleString();
  const customerName = order.customerName || 'Guest';
  const channel = order.channel || 'dine-in';
  const tableNumber = order.tableNumber;
  const deliveryAddress = order.deliveryAddress;
  const customerPhone = order.customerPhone || '';
  const paymentMethod = order.paymentMethod || 'card';
  const subtotal = order.subtotal || 0;
  const discount = order.discount || 0;
  const taxable = subtotal - discount;
  const serviceCharge = order.serviceCharge !== undefined ? order.serviceCharge : (taxable * 0.10);
  const vat = order.vat !== undefined ? order.vat : ((taxable + serviceCharge) * 0.15);
  const total = order.total || (taxable + serviceCharge + vat + (channel === 'delivery' ? 4.50 : 0));
  const totalEtb = order.totalEtb !== undefined ? order.totalEtb : (total * 120.00);
  const promoCode = order.promoCodeUsed;

  const itemsHtml = order.items.map((item) => {
    let customText = '';
    if (item.customizationType === 'burger' && item.burgerCustomization) {
      const parts = [
        `Style: ${item.burgerCustomization.pattyStyle}`,
        `Temp: ${item.burgerCustomization.doneness}`,
        `Patties: ${item.burgerCustomization.meatCount}x`
      ];
      if (item.burgerCustomization.allergensToRemove.length > 0) {
        parts.push(`No: ${item.burgerCustomization.allergensToRemove.join(', ')}`);
      }
      if (item.burgerCustomization.specialInstructions) {
        parts.push(`Note: "${item.burgerCustomization.specialInstructions}"`);
      }
      customText = `<div style="font-size: 11px; color: #555; margin-left: 10px; font-style: italic;">└─ ${parts.join(', ')}</div>`;
    } else if (item.customizationType === 'pizza' && item.pizzaCustomization) {
      const parts = [
        `Size: ${item.pizzaCustomization.size}`,
        `Crust: ${item.pizzaCustomization.crust}`,
        `Extra Cheese: ${item.pizzaCustomization.extraCheese ? 'Yes' : 'No'}`
      ];
      if (item.pizzaCustomization.toppings.length > 0) {
        parts.push(`Toppings: ${item.pizzaCustomization.toppings.join(', ')}`);
      }
      if (item.pizzaCustomization.specialInstructions) {
        parts.push(`Note: "${item.pizzaCustomization.specialInstructions}"`);
      }
      customText = `<div style="font-size: 11px; color: #555; margin-left: 10px; font-style: italic;">└─ ${parts.join(', ')}</div>`;
    }

    return `
      <tr style="border-bottom: 1px solid #ddd;">
        <td style="padding: 8px 0; vertical-align: top; font-weight: bold;">
          ${item.quantity}x
        </td>
        <td style="padding: 8px 0; vertical-align: top;">
          <div style="font-weight: bold;">${item.menuItem.name}</div>
          ${customText}
        </td>
        <td style="padding: 8px 0; vertical-align: top; text-align: right; font-family: monospace;">
          $${item.totalPrice.toFixed(2)}
        </td>
        <td style="padding: 8px 0; vertical-align: top; text-align: right; font-weight: bold; font-family: monospace;">
          $${(item.totalPrice * item.quantity).toFixed(2)}
        </td>
      </tr>
    `;
  }).join('');

  const fulfillmentDetail = channel === 'dine-in' 
    ? `<p style="margin: 4px 0;"><strong>Channel:</strong> Dine-In (Table #${tableNumber || 'N/A'})</p>`
    : channel === 'delivery'
    ? `<p style="margin: 4px 0;"><strong>Channel:</strong> Delivery</p><p style="margin: 4px 0; font-size: 11px; color: #444;"><strong>Address:</strong> ${deliveryAddress || 'N/A'}</p>`
    : `<p style="margin: 4px 0;"><strong>Channel:</strong> Takeaway</p>`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${title} #${orderId}</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          color: #111;
          background-color: #fff;
          margin: 0;
          padding: 20px;
          font-size: 13px;
          line-height: 1.4;
        }
        .container {
          max-width: 500px;
          margin: 0 auto;
          border: 1px solid #eee;
          padding: 24px;
          border-radius: 12px;
          box-shadow: 0 4px 6px rgba(0,0,0,0.05);
        }
        h1 {
          font-size: 20px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin: 0 0 4px 0;
          text-align: center;
          font-weight: 800;
        }
        .subtitle {
          text-align: center;
          color: #666;
          margin: 0 0 16px 0;
          font-size: 11px;
        }
        .divider {
          border-top: 2px dashed #000;
          margin: 16px 0;
        }
        .order-info {
          font-size: 12px;
          margin-bottom: 16px;
        }
        .order-info p {
          margin: 4px 0;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin: 16px 0;
        }
        th {
          border-bottom: 2px solid #000;
          text-align: left;
          padding: 8px 0;
          font-size: 11px;
          text-transform: uppercase;
          color: #444;
        }
        .totals {
          margin-top: 16px;
          font-size: 13px;
        }
        .totals-row {
          display: flex;
          justify-content: space-between;
          margin: 4px 0;
        }
        .totals-row.grand-total {
          font-size: 16px;
          font-weight: 800;
          border-top: 2px solid #000;
          padding-top: 8px;
          margin-top: 8px;
        }
        .footer {
          margin-top: 24px;
          text-align: center;
          font-size: 11px;
          color: #666;
          font-style: italic;
        }
        @media print {
          body {
            padding: 0;
          }
          .container {
            border: none;
            box-shadow: none;
            padding: 0;
            max-width: 100%;
          }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Kee'ol Restaurant</h1>
        <div class="subtitle">Gourmet Dining &amp; Pure Craftsmanship<br>123 Kee'ol Plaza, Food District • Tel: +1 (555) 123-4567</div>
        
        <div class="divider"></div>
        
        <div class="order-info">
          <p><strong>Order ID:</strong> #${orderId}</p>
          <p><strong>Date/Time:</strong> ${dateStr}</p>
          <p><strong>Customer:</strong> ${customerName} (${customerPhone || 'No Phone'})</p>
          ${fulfillmentDetail}
          <p><strong>Payment Mode:</strong> ${paymentMethod.toUpperCase()}</p>
          ${promoCode ? `<p><strong>Promo Code:</strong> ${promoCode}</p>` : ''}
        </div>
        
        <div class="divider"></div>
        
        <table>
          <thead>
            <tr>
              <th style="width: 10%;">Qty</th>
              <th style="text-align: left; width: 60%;">Item</th>
              <th style="text-align: right; width: 15%;">Price</th>
              <th style="text-align: right; width: 15%;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>
        
        <div class="divider"></div>
        
        <div class="totals">
          <div class="totals-row">
            <span>Subtotal</span>
            <span style="font-family: monospace;">$${subtotal.toFixed(2)} (${(subtotal * 120).toFixed(2)} Br)</span>
          </div>
          ${discount > 0 ? `
          <div class="totals-row" style="color: #d94e34;">
            <span>Discount</span>
            <span style="font-family: monospace;">-$${discount.toFixed(2)} (-${(discount * 120).toFixed(2)} Br)</span>
          </div>
          ` : ''}
          <div class="totals-row">
            <span>Service Charge (10%)</span>
            <span style="font-family: monospace;">+$${serviceCharge.toFixed(2)} (+${(serviceCharge * 120).toFixed(2)} Br)</span>
          </div>
          <div class="totals-row">
            <span>VAT (15% Adama/Oromia)</span>
            <span style="font-family: monospace;">+$${vat.toFixed(2)} (+${(vat * 120).toFixed(2)} Br)</span>
          </div>
          ${channel === 'delivery' ? `
          <div class="totals-row">
            <span>Delivery Service Fee</span>
            <span style="font-family: monospace;">+$4.50 (${(4.50 * 120).toFixed(2)} Br)</span>
          </div>
          ` : ''}
          <div class="totals-row grand-total">
            <span>Total USD</span>
            <span style="font-family: monospace;">$${total.toFixed(2)}</span>
          </div>
          <div class="totals-row" style="font-size: 15px; font-weight: 800; color: #d94e34; padding-top: 4px;">
            <span>Total Paid (ETB)</span>
            <span style="font-family: monospace;">${totalEtb.toFixed(2)} Br</span>
          </div>
        </div>
        
        <div class="divider"></div>
        
        <div class="footer">
          Thank you for dining with us!<br>
          We hope to serve you again soon.
        </div>
      </div>
      <script>
        window.onload = function() {
          window.focus();
          window.print();
          setTimeout(function() {
            window.parent.postMessage({ type: 'KEEOL_PRINT_DONE', orderId: '${orderId}' }, '*');
          }, 500);
        };
      </script>
    </body>
    </html>
  `;

  doc.open();
  doc.write(html);
  doc.close();

  const handleMessage = (event: MessageEvent) => {
    if (event.data && event.data.type === 'KEEOL_PRINT_DONE' && event.data.orderId === orderId) {
      window.removeEventListener('message', handleMessage);
      try {
        document.body.removeChild(iframe);
      } catch (e) {
        // Silently catch if already removed
      }
    }
  };
  window.addEventListener('message', handleMessage);
}
