import React from "react";
import PaymentButton from "./PaymentButton.jsx"
// import PaymentButton from "./PaymentButton.jsx"

export default function App() {
  return (
    <div style={{ fontFamily: "system-ui, Arial, sans-serif", padding: 24 }}>
      <h2>Cashfree Sandbox Payment</h2>
      <PaymentButton />
    </div>
  );
}
