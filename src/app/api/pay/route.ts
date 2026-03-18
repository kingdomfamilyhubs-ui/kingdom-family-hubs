
import { NextResponse } from 'next/server';

/**
 * @fileOverview Flutterwave Integration API
 * Handles the secure initialization of payment signals for the GIFGC grid.
 */

export async function POST(req: Request) {
  try {
    const { amount, type, method, email, name, metadata } = await req.json();

    // FLW_SECRET_KEY must be established in the deployment environment.
    const secretKey = process.env.FLW_SECRET_KEY || "FLWSECK_TEST-SIMULATED-KEY";
    
    // Construct the verification coordinate
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:9002";

    const res = await fetch("https://api.flutterwave.com/v3/payments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tx_ref: `GIFGC-${type}-${Date.now()}`,
        amount: amount,
        currency: "ZMW",
        redirect_url: `${baseUrl}/payment-success`,
        payment_options: method === "mobile" ? "mobilemoneyzambia" : "card",
        customer: {
          email: email || "citizen@hub.net",
          name: name || "Kingdom Steward",
        },
        meta: metadata || {},
        customizations: {
          title: "Kingdom Family Hub",
          description: `Stewardship Protocol: ${type}`,
          logo: "https://picsum.photos/seed/gifgc/200/200",
        },
      }),
    });

    const data = await res.json();

    if (data.status === "success") {
      return NextResponse.json({ url: data.data.link });
    } else {
      return NextResponse.json({ 
        error: data.message || "Failed to initialize gateway signal." 
      }, { status: 400 });
    }
  } catch (e: any) {
    console.error("[GATEWAY_ERROR]", e);
    return NextResponse.json({ error: "Internal Protocol Interference" }, { status: 500 });
  }
}
