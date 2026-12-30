import { ORDER_STATUS_LABEL, type OrderStatus } from '@react-lab/shared';
import styles from './StatusBadge.module.css';

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={styles.badge} data-status={status}>
      {ORDER_STATUS_LABEL[status]}
    </span>
  );
}
