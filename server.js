// import exrpess, { application } from "express"
import express from "express"
// import dotenv from "dotenv";
import cors from "cors";
import axios from "axios";
import dotenv from "dotenv"

dotenv.config();


const app = express();
app.use(cors());
app.use(express.json());


const {
  CASHFREE_APP_ID,
  CASHFREE_SECRET,
  CASHFREE_API_VERSION,
  CASHFREE_ENV,
  PORT
  
} = process.env;

console.log("api ", CASHFREE_APP_ID);


const Cf_base = CASHFREE_ENV === "SANDBOX" ? "https://sandbox.cashfree.com": "https://api.cashfree.com"

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/create-order" , async( req , res)=>{

    try {

      console.log("hit create order");
        
      const {
      orderAmount, // e.g., 499.00
      orderCurrency = "INR",
      customerId,
      customerEmail,
      customerPhone,
      orderNote,
      returnUrl,    // optional
      notifyUrl } = req.body

      console.log( "datta" ,  orderAmount, // e.g., 499.00
      orderCurrency,
      customerId,
      customerEmail,
      customerPhone,
      orderNote,
      returnUrl,    // optional
      notifyUrl);
      

      if(! orderAmount || ! customerId){
        return res.status(401).json({message: "orderamount and customerid is required"})
      } 

      const payload = {
      order_amount: Number(orderAmount),
      order_currency: orderCurrency,
      order_note: orderNote || "Sandbox test order",
      customer_details: {
        customer_id: String(customerId),
        customer_email: customerEmail || "test@example.com",
        customer_phone: customerPhone || "9999999999",
      },
      order_meta: {
        return_url: returnUrl || "https://example.com/return",
        notify_url: notifyUrl || "https://example.com/webhook",
      },
    };


     const { data } = await axios.post(`${Cf_base}/pg/orders`, payload, {
      headers: {
        "Content-Type": "application/json",
        "x-client-id": CASHFREE_APP_ID,
        "x-client-secret": CASHFREE_SECRET,
        "x-api-version": CASHFREE_API_VERSION,
      },
      timeout: 15000,
    })

      return res.json({
      orderId: data?.order_id,
      paymentSessionId: data?.payment_session_id,
      cfOrder: data, // optional for debugging
    });

    } catch {
        console.error(error);
            }
})

app.post("/webhook/cashfree", express.json({ type: "*/*" }), async (req, res) => {
  // TODO: Verify webhook signature if configured; update order status
  console.log("Cashfree webhook received:", req.headers, req.body);
  res.sendStatus(200);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});