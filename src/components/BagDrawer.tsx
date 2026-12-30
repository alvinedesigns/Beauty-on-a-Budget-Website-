import { useState, type Dispatch, type FormEvent, type SetStateAction } from 'react';
import { ArrowRight, Check, MessageCircle, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { createWhatsAppLink } from '../config/store';
import { formatKES } from '../lib/format';
import { useEscapeClose } from '../lib/hooks';
import type { CartLine, DeliveryOption, Order } from '../types';
import { ProductImage } from './ProductImage';

const deliveryOptions: DeliveryOption[] = [
  { id: 'pickup', label: 'In-store pickup · Utawala shop', detail: 'Free', price: 0 },
  { id: 'utawala', label: 'Utawala / Eastern Bypass rider', detail: 'KSh 150', price: 150 },
  { id: 'nairobi', label: 'Nairobi CBD & environs rider', detail: 'KSh 300', price: 300 },
  { id: 'nationwide', label: 'Nationwide parcel · G4S / Wells Fargo', detail: 'KSh 450', price: 450 },
];

const FREE_DELIVERY_FROM = 3500;

type BagDrawerProps = {
  cart: CartLine[];
  setCart: Dispatch<SetStateAction<CartLine[]>>;
  setOrders: Dispatch<SetStateAction<Order[]>>;
  onClose: () => void;
  checkoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
};

export function BagDrawer({
  cart,
  setCart,
  setOrders,
  onClose,
  checkoutOpen,
  setCheckoutOpen,
}: BagDrawerProps) {
  const [promo, setPromo] = useState('');
  const [promoApplied, setPromoApplied] = useState('');
  const [deliveryId, setDeliveryId] = useState('pickup');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  useEscapeClose(onClose);

  const subtotal = cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const discountRate = promoApplied === 'GLOW10' ? 0.1 : promoApplied === 'UTAWALA15' ? 0.15 : 0;
  const discount = Math.round(subtotal * discountRate);
  const delivery = deliveryOptions.find((option) => option.id === deliveryId) ?? deliveryOptions[0];
  const freeDelivery = subtotal >= FREE_DELIVERY_FROM;
  const total = subtotal - discount + (freeDelivery ? 0 : delivery.price);
  const remainingForFree = Math.max(0, FREE_DELIVERY_FROM - subtotal);

  const updateQuantity = (id: string, delta: number) =>
    setCart((current) =>
      current
        .map((line) =>
          line.product.id === id ? { ...line, quantity: Math.max(0, line.quantity + delta) } : line,
        )
        .filter((line) => line.quantity > 0),
    );

  const applyPromo = () => {
    const normalized = promo.trim().toUpperCase();
    setPromoApplied(normalized === 'GLOW10' || normalized === 'UTAWALA15' ? normalized : '');
  };

  const handleCheckout = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const itemText = cart.map((line) => `${line.quantity} x ${line.product.name}`).join('\n');
    const message = `Hi Beauty On A Budget, I would like to place an order.\n\n${itemText}\n\nDelivery: ${delivery.label}\nName: ${customerName}\nPhone: ${customerPhone}\nNote: ${customerNote || 'None'}\nTotal: ${formatKES(total)}`;
    setOrders((current) => [
      {
        id: `order-${Date.now()}`,
        createdAt: new Date().toISOString(),
        customerName,
        customerPhone,
        delivery: delivery.label,
        total,
        status: 'Pending',
        items: cart,
      },
      ...current,
    ]);
    window.open(createWhatsAppLink(message), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="bag-drawer glass-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="drawer-header">
          <div>
            <span className="eyebrow">Your edit</span>
            <h2>Shopping bag</h2>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close shopping bag" autoFocus>
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="bag-empty">
            <ShoppingBag size={34} aria-hidden="true" />
            <h3>Your bag is waiting</h3>
            <p>Add something lovely and it will appear here.</p>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Continue shopping
            </button>
          </div>
        ) : (
          <>
            <div className="bag-lines">
              {cart.map((line) => (
                <div className="bag-line" key={line.product.id}>
                  <div className="bag-thumb">
                    <ProductImage product={line.product} alt="" />
                  </div>
                  <div className="bag-line-content">
                    <b>{line.product.name}</b>
                    <span>{line.product.size}</span>
                    <strong>{formatKES(line.product.price * line.quantity)}</strong>
                    <div className="quantity-control">
                      <button
                        type="button"
                        onClick={() => updateQuantity(line.product.id, -1)}
                        aria-label={`Remove one ${line.product.name}`}
                      >
                        <Minus size={13} aria-hidden="true" />
                      </button>
                      <b>{line.quantity}</b>
                      <button
                        type="button"
                        onClick={() => updateQuantity(line.product.id, 1)}
                        aria-label={`Add one ${line.product.name}`}
                      >
                        <Plus size={13} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bag-summary">
              <div className="promo-input">
                <label className="sr-only" htmlFor="bag-promo">
                  Promo code
                </label>
                <input
                  id="bag-promo"
                  value={promo}
                  onChange={(event) => setPromo(event.target.value)}
                  placeholder="Promo code (try GLOW10)"
                />
                <button type="button" onClick={applyPromo}>
                  Apply
                </button>
              </div>
              {promoApplied && (
                <span className="promo-success">
                  <Check size={13} aria-hidden="true" /> {promoApplied} applied
                </span>
              )}

              <div className="summary-row">
                <span>Subtotal</span>
                <b>{formatKES(subtotal)}</b>
              </div>
              {discount > 0 && (
                <div className="summary-row discount-row">
                  <span>Offer discount</span>
                  <b>-{formatKES(discount)}</b>
                </div>
              )}
              <div className="summary-row">
                <span>Delivery</span>
                <b>{freeDelivery ? 'Free' : formatKES(delivery.price)}</b>
              </div>
              {!freeDelivery && (
                <p className="free-delivery-hint">
                  Add {formatKES(remainingForFree)} more for free delivery across Kenya.
                </p>
              )}

              <div className="delivery-select">
                <label>How would you like it?</label>
                {deliveryOptions.map((option) => (
                  <label className="delivery-option" key={option.id}>
                    <input
                      type="radio"
                      checked={deliveryId === option.id}
                      onChange={() => setDeliveryId(option.id)}
                      name="delivery"
                    />
                    <span>
                      <b>{option.label}</b>
                      <small>{freeDelivery ? 'Free delivery unlocked' : option.detail}</small>
                    </span>
                  </label>
                ))}
              </div>

              <div className="summary-total">
                <span>Total</span>
                <strong>{formatKES(total)}</strong>
              </div>

              {checkoutOpen ? (
                <form className="checkout-form" onSubmit={handleCheckout}>
                  <div className="checkout-title">
                    <b>Almost yours</b>
                    <span>Share your details and send the order securely on WhatsApp.</span>
                  </div>
                  <label>
                    <span>Full name</span>
                    <input
                      required
                      value={customerName}
                      onChange={(event) => setCustomerName(event.target.value)}
                      placeholder="Your name"
                    />
                  </label>
                  <label>
                    <span>Phone number</span>
                    <input
                      required
                      value={customerPhone}
                      onChange={(event) => setCustomerPhone(event.target.value)}
                      placeholder="07XX XXX XXX"
                      type="tel"
                    />
                  </label>
                  <label>
                    <span>Delivery note (optional)</span>
                    <textarea
                      value={customerNote}
                      onChange={(event) => setCustomerNote(event.target.value)}
                      placeholder="Estate, landmark or pickup time"
                      rows={3}
                    />
                  </label>
                  <button className="btn btn-primary full" type="submit">
                    Send order on WhatsApp <MessageCircle size={16} aria-hidden="true" />
                  </button>
                </form>
              ) : (
                <button type="button" className="btn btn-primary full" onClick={() => setCheckoutOpen(true)}>
                  Continue to checkout <ArrowRight size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
