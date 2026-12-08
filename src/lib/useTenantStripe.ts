"use client";
import { useEffect, useState } from "react";
import { loadStripe, Stripe } from "@stripe/stripe-js";
import { customerApi } from "@/lib/customerApi";

// Each store takes payments into its own Stripe account, so its publishable key is fetched
// at runtime rather than baked in at build time. paymentsEnabled is null while loading and
// false when the store hasn't set up Stripe (it then can't take orders or sell gift cards).
export function useTenantStripe() {
  const [stripePromise, setStripePromise] = useState<Promise<Stripe | null> | null>(null);
  const [paymentsEnabled, setPaymentsEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    customerApi.get("/payment-config")
      .then(config => {
        const key = (config as { stripe_publishable_key: string | null }).stripe_publishable_key;
        if (key) setStripePromise(loadStripe(key));
        setPaymentsEnabled(!!key);
      })
      .catch(() => setPaymentsEnabled(false));
  }, []);

  return { stripePromise, paymentsEnabled };
}
