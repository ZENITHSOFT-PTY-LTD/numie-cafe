"use client";

import { useEffect } from "react";
import { saveOrderId } from "@/lib/order-history";

export function SaveOrder({ id }: { id: string }) {
  useEffect(() => {
    saveOrderId(id);
  }, [id]);
  return null;
}
