import { useState } from "react";
import { RemitaPayButton } from "../src/components/RemitaPayButton";
import type { RemitaPaymentConfig, RemitaSuccessfulPayment, RemitaPaymentError } from "../src/types";
import type { RemitaEnvironment } from "../src/types/public";

type LogEntry = {
  id: number;
  kind: "ok" | "err" | "inf";
  message: string;
  time: string;
};

let seq = 0;
function now() {
  return new Date().toLocaleTimeString("en-GB", { hour12: false });
}

export function App() {
  const [environment, setEnvironment] = useState<RemitaEnvironment>("demo");
  const [key, setKey] = useState("your-public-key");
  const [transactionId, setTransactionId] = useState(() => `trx-${Date.now()}`);
  const [rrr, setRrr] = useState("321489526389");
  const [log, setLog] = useState<LogEntry[]>([]);

  const addLog = (kind: LogEntry["kind"], message: string) => {
    setLog((prev) => [
      ...prev,
      { id: ++seq, kind, message, time: now() },
    ]);
  };

  const handleSuccess = (res: RemitaSuccessfulPayment) => {
    addLog("ok", `onSuccess — txId: ${res.transactionId}  status: ${res.status}`);
  };

  const handleError = (err: RemitaPaymentError) => {
    addLog("err", `onError — ${err.message}`);
  };

  const handleClose = () => {
    addLog("inf", "onClose — modal dismissed");
  };

  const config: RemitaPaymentConfig = {
    key,
    transactionId,
    rrr,
    extendedData: {
      customFields: [
        {
          name: "rrr",
          value: rrr,
        },
      ],
    },
    onSuccess: handleSuccess,
    onError: handleError,
    onClose: handleClose,
  };

  return (
    <>
      <h1>remita-inline playground</h1>
      <p className="sub">Edit the fields and click the button to invoke the Remita SDK.</p>

      <div className="card">
        <label>Environment</label>
        <select
          value={environment}
          onChange={(e) => { setEnvironment(e.target.value as RemitaEnvironment); }}
          style={{
            width: "100%",
            padding: "8px 10px",
            border: "1px solid #ccc",
            borderRadius: 6,
            fontSize: "0.95rem",
            marginBottom: 16,
          }}
        >
          <option value="demo">demo</option>
          <option value="production">production</option>
        </select>

        <label>Public key</label>
        <input value={key} onChange={(e) => { setKey(e.target.value); }} />

        <label>Transaction ID</label>
        <input value={transactionId} onChange={(e) => { setTransactionId(e.target.value); }} />

        <label>RRR</label>
        <input value={rrr} onChange={(e) => { setRrr(e.target.value); }} />

        <RemitaPayButton
          paymentConfig={config}
          paymentOptions={{ environment }}
          loadingText="Loading Remita SDK..."
          className="pay-btn"
          onPaymentStart={() => { addLog("inf", "onPaymentStart — SDK loading…"); }}
          onPaymentError={(err) => { addLog("err", `onPaymentError — ${err.message}`); }}
        >
          Pay with RRR
        </RemitaPayButton>
      </div>

      <h2 style={{ fontSize: "0.9rem", marginBottom: 8 }}>Event log</h2>
      <div className="log">
        {log.length === 0 && <span style={{ color: "#555" }}>No events yet.</span>}
        {log.map((entry) => (
          <div key={entry.id} className="entry">
            <span className="ts">{entry.time}</span>
            <span className={entry.kind}>{entry.message}</span>
          </div>
        ))}
      </div>
    </>
  );
}
