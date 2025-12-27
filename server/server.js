import dotenv from "dotenv";
import express from "express";
import Stripe from "stripe";
import cors from "cors";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json()); // correct JSON parser (no body-parser needed)

// Initialize Stripe with Secret Key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Create dynamic payment link (for QR)
app.post("/create-payment-link", async (req, res) => {
  try {
    // expected body: { name: "Product name", amount: 199.5, currency: "INR" }
    const { name, amount, currency = "INR" } = req.body;

    if (!name || !amount) {
      return res.status(400).json({ error: "Missing product name or amount" });
    }

    // Convert amount to smallest currency unit (paise)
    const unitAmount = Math.round(Number(amount) * 100);

    // Create payment link
    const paymentLink = await stripe.paymentLinks.create({
      line_items: [
        {
          price_data: {
            currency: currency,
            product_data: { name },
            unit_amount: unitAmount,
          },
          quantity: 1,
        },
      ],
    });

    // Return payment link URL (use this to generate QR)
    res.json({ url: paymentLink.url });

  } catch (err) {
    console.error("Stripe Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Start Server
const PORT = process.env.PORT || 4242;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
