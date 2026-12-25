"use client";

import { useState } from "react";
import { BellRing, ClipboardList } from "lucide-react";
import styles from "./studio-home.module.css";

export function RoofingDemo() {
  const [showAlert, setShowAlert] = useState(false);
  const [job, setJob] = useState("Roof repair");
  const Icon = showAlert ? BellRing : ClipboardList;

  return (
    <div className={styles.demo}>
      <div aria-live="polite" aria-atomic="true">
        <div className={styles.demoLine}>
          <Icon size={18} aria-hidden="true" />
          {showAlert ? "Telegram · Owner’s phone" : "Facebook quote form"}
        </div>
        <div key={String(showAlert)} className={styles.message}>
          <strong>{showAlert ? "New roofing enquiry" : "Request a roofing quote"}</strong>
          <p>Alex · (613) 555-0142</p>
          {showAlert ? (
            <>
              <p>{job} · Ottawa</p>
              <p>Source: Facebook lead form</p>
            </>
          ) : (
            <label>
              What do you need in Ottawa?
              <select value={job} onChange={(event) => setJob(event.target.value)}>
                <option>Roof repair</option>
                <option>Roof replacement</option>
                <option>Roof inspection</option>
              </select>
            </label>
          )}
        </div>
      </div>
      <button type="button" className="studio-button studio-button--light" onClick={() => setShowAlert(!showAlert)}>
        {showAlert ? "Show the form again" : "Preview the owner’s alert"}
      </button>
      <small>Interactive example with fictional details. Nothing is sent.</small>
    </div>
  );
}
