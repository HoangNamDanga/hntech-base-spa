"use client";

import React, { useState } from "react";
import { useCart, type AddToCartInput } from "@/context/CartContext";

interface AddToCartButtonProps {
  product: AddToCartInput;
  quantity?: number;
  disabled?: boolean;
  label?: string;
  addedLabel?: string;
  className?: string;
  onAdded?: () => void;
}

export function AddToCartButton({
  product,
  quantity = 1,
  disabled = false,
  label = "+ Giỏ hàng",
  addedLabel = "Đã thêm ✓",
  className = "",
  onAdded,
}: AddToCartButtonProps) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;

    addItem({
      ...product,
      quantity: Math.max(1, quantity),
    });

    setJustAdded(true);
    onAdded?.();
    window.setTimeout(() => {
      setJustAdded(false);
    }, 1200);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      className={`rounded bg-[#16a34a] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#15803d] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {justAdded ? addedLabel : label}
    </button>
  );
}
