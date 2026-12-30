import type { Dispatch, SetStateAction } from 'react';
import { Package, Truck } from 'lucide-react';
import { formatKES } from '../lib/format';
import type { Order } from '../types';

export function OrderManager({
  orders,
  setOrders,
}: {
  orders: Order[];
  setOrders: Dispatch<SetStateAction<Order[]>>;
}) {
  return (
    <section className="admin-card glass-panel order-manager">
      <div className="admin-card-heading">
        <div>
          <span className="eyebrow">Customer care</span>
          <h2>Incoming orders</h2>
        </div>
        <Truck size={18} aria-hidden="true" />
      </div>

      {orders.length === 0 ? (
        <div className="admin-empty">
          <Package size={26} aria-hidden="true" />
          <h3>No orders yet</h3>
          <p>New WhatsApp checkout orders will appear here.</p>
        </div>
      ) : (
        <div className="order-list">
          {orders.map((order) => (
            <div className="order-row" key={order.id}>
              <div className="order-main">
                <b>{order.customerName}</b>
                <span>
                  {order.items.reduce((sum, item) => sum + item.quantity, 0)} items · {order.delivery}
                </span>
                <small>{new Date(order.createdAt).toLocaleString('en-KE')}</small>
              </div>
              <strong>{formatKES(order.total)}</strong>
              <select
                aria-label={`Order status for ${order.customerName}`}
                value={order.status}
                onChange={(event) =>
                  setOrders((current) =>
                    current.map((item) =>
                      item.id === order.id ? { ...item, status: event.target.value as Order['status'] } : item,
                    ),
                  )
                }
              >
                <option>Pending</option>
                <option>Paid</option>
                <option>Dispatched</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
