
/**
 * @fileOverview Payment Engine Protocol
 * Handles the initialization and coordination of giving transactions via 
 * Flutterwave Gateway.
 */

export interface PaymentInitialization {
  amount: number;
  currency: string;
  type: string; // TITHE, SEED, COURSE, etc.
  method: 'MOBILE_MONEY' | 'CARD';
  provider?: string; // MTN, AIRTEL, ZAMTEL
  email?: string;
  name?: string;
  metadata?: any;
}

/**
 * Initializes a payment signal with the gateway.
 * @param data The payment parameters.
 */
export async function initiatePayment(data: PaymentInitialization): Promise<{ success: boolean; url?: string; error?: string }> {
  console.log(`[PAYMENT_ENGINE] Initiating ${data.type} signal via Flutterwave...`);

  try {
    const response = await fetch("/api/pay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...data,
        method: data.method === 'MOBILE_MONEY' ? 'mobile' : 'card'
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Gateway protocol interference.");
    }

    // Success response provides the hosted checkout URL
    return { 
      success: true, 
      url: result.url
    };
  } catch (e: any) {
    console.error("[PAYMENT_ENGINE] Protocol Error:", e);
    return { success: false, error: e.message || "Failed to establish gateway link." };
  }
}
