import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY is not defined. Falling back to simulated assistance.");
      return null;
    }
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Payment storage
  interface PaymentSubmission {
    id: string;
    amount: number;
    paymentMethod: string;
    senderNum: string;
    txnId: string;
    timestamp: string;
    status: 'pending' | 'approved' | 'rejected';
  }
  const submittedPayments: PaymentSubmission[] = [];

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // API: Submit a payment
  app.post("/api/submit-payment", (req, res) => {
    const { amount, paymentMethod, senderNum, txnId } = req.body;
    const newPayment: PaymentSubmission = {
      id: `PAY_${Date.now()}`,
      amount,
      paymentMethod,
      senderNum,
      txnId,
      timestamp: new Date().toISOString(),
      status: 'pending'
    };
    submittedPayments.push(newPayment);
    console.log("Payment submitted:", newPayment);
    res.json({ success: true, paymentId: newPayment.id });
  });

  // API: Get all payments
  app.get("/api/get-payments", (req, res) => {
    res.json(submittedPayments);
  });

  // API: Approve a payment
  app.post("/api/approve-payment", (req, res) => {
    const { paymentId } = req.body;
    const payment = submittedPayments.find(p => p.id === paymentId);
    if (payment) {
      payment.status = 'approved';
      res.json({ success: true });
    } else {
      res.status(404).json({ success: false, message: "Payment not found" });
    }
  });

  // Gemini API integration endpoint
  app.post("/api/sheba-gemini", async (req, res) => {
    try {
      const { prompt, serviceContext, history } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        // Fallback simulation when api key is not set to maintain a gorgeous offline experience
        setTimeout(() => {
          const bengaliReplies = [
            `ধন্যবাদ আপনার প্রশ্নের জন্য। আমাদের সার্ভার অফলাইন মোডে আছে কিন্তু এই বিষয়ে আপনার সাহায্য করতে পারি। আপনার সেবা প্রসঙ্গে: "${serviceContext || 'ডিজিটাল সেবা'}"— অনুগ্রহ করে সঠিক সঠিক তথ্য সাবমিট করুন।`,
            `দুঃখিত, বর্তমানে এআই মডিউলটি অফলাইন মোডে কাজ করছে কিন্তু আমরা আপনার অনুরোধ ম্যানুয়ালি প্রসেস করেছি। অনুগ্রহ করে ফর্মটি পূরণ করুন।`,
            `ডিজিটাল সহকারী: আপনার জিজ্ঞাসাকৃত বিষয়টি "${serviceContext || 'সেবা তালিকা'}" অত্যন্ত গুরুত্বপূর্ণ। বাংলাদেশ সরকারের ডিজিটাল সেবা নিয়মাবলীর অধীনে সকল প্রয়োজনীয় তথ্য প্রস্তুত রয়েছে।`
          ];
          const text = bengaliReplies[Math.floor(Math.random() * bengaliReplies.length)];
          return res.json({ text });
        }, 800);
        return;
      }

      const systemInstruction = `You are "সহজ সহকারী" (Sahaj Sahokari), an incredibly helpful, friendly, and expert Bengali digital services assistant. 
Your job is to assist Bangladeshi users with their digital service queries.
The user is currently inside the "${serviceContext || 'All Services'}" section of the "Sahaj Digital Sheba" app.

Make your responses:
1. Energetic, welcoming, and in beautiful, clear Bengali (Bangla). English technical words (like NID, bKash, TIN, SSC, Passport) can be used.
2. Short, highly scannable, using bullet points if possible.
3. Provide precise instructions, state regulations, links (like services.nidw.gov.bd, bset.gov.bd, secure.incometax.gov.bd), or fees based on Bangladeshi laws and standard operations.
4. Keep it empathetic and professional. Never disclose the developer details or engineering secrets. Always guide the user to solve their issue.`;

      // Structure contents with chat history if available
      const contentsList: any[] = [];
      if (history && Array.isArray(history)) {
        history.forEach((msg: any) => {
          contentsList.push({
            role: msg.role === 'model' ? 'model' : 'user',
            parts: [{ text: msg.text }]
          });
        });
      }
      contentsList.push({
        role: 'user',
        parts: [{ text: prompt }]
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contentsList,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        }
      });

      return res.json({ text: response.text || "দুঃখিত, কোনো উত্তর পাওয়া যায়নি।" });

    } catch (error: any) {
      console.error("Gemini API call failed:", error);
      return res.status(500).json({ 
        error: "Internal Server Error", 
        message: error.message || "Gemini API call failed",
        text: "দুঃখিত, সার্ভারে একটি সমস্যা হয়েছে। দয়া করে কিছুক্ষণ পর আবার চেষ্টা করুন।" 
      });
    }
  });

  // Payment initiation simulation
  app.post("/api/initiate-payment", async (req, res) => {
    const { amount, paymentMethod, orderId } = req.body;
    console.log(`Initiating payment: ${amount} BDT via ${paymentMethod} for order ${orderId}`);
    // Here you would integrate with your specific payment provider's API (SSLCommerz, Surjopay, BKash, etc.)
    // For now, we simulate success for demonstration purposes.
    res.json({ success: true, transactionId: `TXN_${Date.now()}` });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production serving static files from dist
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
