import React, { useState } from "react";
import axios from "axios";
import { load } from "@cashfreepayments/cashfree-js";

export default function PaymentButton() {
  const [loading, setLoading] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);

  // Use Vite env and fallback to your backend port (adjust if needed)
  const BACKEND_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

  const createOrder = async () => {
    const payload = {
      orderAmount: 499.0,
      orderCurrency: "INR",
      customerId: "cust_123",
      customerEmail: "dev@test.com",
      customerPhone: "9999999999",
      orderNote: "React sandbox test",
      returnUrl: "https://example.com/return",
      notifyUrl: "https://example.com/webhook",
    };

    const res = await axios.post(`${BACKEND_URL}/api/create-order`, payload, {
      headers: { "Content-Type": "application/json" },
    });
    return res.data;
    console.log("response data" , res.data);
    
     // { orderId, paymentSessionId, cfOrder }
  };

  const pay = async () => {
    setLoading(true);
    try {
      const { paymentSessionId, orderId } = await createOrder();
      if (!paymentSessionId) {
        throw new Error("No paymentSessionId received from backend.");
      }
      setLastOrder({ orderId, paymentSessionId });

      const cashfree = await load({ mode: "sandbox" });
      const result = await cashfree.checkout({ paymentSessionId });
      console.log("Checkout result:", result);
      alert("Checkout finished. Check backend/webhook for final status.");
    } catch (e) {
      console.error(e);
      alert(e?.response?.data?.error || e.message || "Payment failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <button disabled={loading} onClick={pay} style={{ padding: "10px 16px" }}>
        {loading ? "Processing..." : "Pay ₹499 (Sandbox)"}
      </button>

      {lastOrder && (
        <pre style={{ marginTop: 16, background: "#f7f7f7", padding: 12 }}>
{JSON.stringify(lastOrder, null, 2)}
        </pre>
      )}
    </div>
  );
}
