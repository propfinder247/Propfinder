"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function MortgageCalculator() {
  const [amount, setAmount] = useState("5000000");
  const [rate, setRate] = useState("8.5");
  const [years, setYears] = useState("20");
  const principal = Number(amount);
  const annualRate = Number(rate);
  const months = Number(years) * 12;
  const monthlyRate = annualRate / 1200;
  const valid =
    principal > 0 && Number.isFinite(principal) &&
    rate !== "" && annualRate >= 0 && annualRate <= 100 &&
    Number.isInteger(Number(years)) && months >= 12 && months <= 480;
  const monthlyPayment = monthlyRate === 0
    ? principal / months
    : (principal * monthlyRate) / -Math.expm1(-months * Math.log1p(monthlyRate));

  return (
    <div className="loan-calculator">
      <div>
        <Calculator size={26} aria-hidden="true" />
        <h2>Home loan EMI calculator</h2>
        <p className="muted">Estimate your monthly payment before you shortlist a home.</p>
      </div>
      <div className="loan-fields">
        <label>
          Loan amount (₹)
          <input type="number" min="1" value={amount} onChange={(event) => setAmount(event.target.value)} />
        </label>
        <label>
          Annual interest (%)
          <input type="number" min="0" max="100" step="any" value={rate} onChange={(event) => setRate(event.target.value)} />
        </label>
        <label>
          Tenure (years)
          <input type="number" min="1" max="40" value={years} onChange={(event) => setYears(event.target.value)} />
        </label>
      </div>
      <output className="loan-result" aria-live="polite">
        <span>Estimated monthly EMI</span>
        <strong>{valid && Number.isFinite(monthlyPayment) ? rupees.format(monthlyPayment) : "—"}</strong>
      </output>
    </div>
  );
}
