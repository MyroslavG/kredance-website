import { Send } from "lucide-react";
import styles from "./studio-home.module.css";

export function RoofingDemo() {
  return (
    <aside className={styles.message} aria-label="Example phone notification">
      <div className={styles.messageHeader}>
        <span className={styles.messageIcon}><Send size={17} aria-hidden="true" /></span>
        Telegram
        <span className={styles.exampleLabel}>Example</span>
      </div>
      <strong>New quote request</strong>
      <p>Roof repair in Ottawa</p>
      <p>Alex · (613) 555-0142</p>
    </aside>
  );
}
