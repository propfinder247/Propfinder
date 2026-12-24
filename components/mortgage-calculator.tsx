"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";

const digits = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const money = (n: number) => "₹" + digits.format(Math.round(n));
const fields = [
  { key: "amount", label: "Loan amount", min: 100000, max: 100000000, step: 1, format: money },
  { key: "years", label: "Loan tenure", min: 1, max: 30, step: 1, format: (n: number) => n + (n === 1 ? " year" : " years") },
  { key: "rate", label: "Interest rate", min: 0.5, max: 15, step: 0.01, format: (n: number) => n + "% p.a." },
] as const;

export function MortgageCalculator() {
  const [values, setValues] = useState({ amount: "20,00,000", years: "15", rate: "9" });
  const [showInfo, setShowInfo] = useState(false);
  const numeric = (value: string) => Number(value.replaceAll(",", ""));
  const principal = numeric(values.amount);
  const months = Number(values.years) * 12;
  const rate = Number(values.rate) / 1200;
  const invalid = fields.find(({ key, min, max }) => {
    const n = numeric(values[key]);
    return !Number.isFinite(n) || n < min || n > max || (key !== "rate" && !Number.isInteger(n));
  });
  const emi = invalid ? 0 : principal * rate / -Math.expm1(-months * Math.log1p(rate));
  const total = emi * months;
  const display = (n: number) => invalid ? "—" : money(n);

  return (
    <div className="emi">
      <h2>Home Loan EMI Calculator</h2>
      <div className="emi-grid">
        <div className="emi-controls">
          {fields.map(({ key, label, min, max, step, format }) => {
            const n = Math.min(max, Math.max(min, numeric(values[key]) || min));
            const update = (value: string) => setValues(prev => ({ ...prev, [key]: value }));
            return (
              <div className="emi-field" key={key}>
                <label>
                  {label}
                  <span>
                    {key === "amount" && "₹"}
                    <input
                      inputMode={key === "rate" ? "decimal" : "numeric"}
                      aria-label={label}
                      aria-invalid={invalid?.key === key}
                      value={values[key]}
                      enterKeyHint="done"
                      onFocus={event => event.currentTarget.select()}
                      onBlur={() => {
                        if (values[key] && Number.isFinite(numeric(values[key]))) {
                          update(key === "amount" ? digits.format(numeric(values[key])) : String(numeric(values[key])));
                        }
                      }}
                      onKeyDown={event => {
                        if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                        event.preventDefault();
                        if (invalid?.key === key) event.currentTarget.select();
                        else event.currentTarget.blur();
                      }}
                      onChange={event => {
                        const raw = event.target.value.replace(/[,₹\s]/g, "");
                        if ((key === "rate" ? /^\d{0,2}(\.\d{0,2})?$/ : /^\d{0,9}$/).test(raw)) update(raw);
                      }}
                    />
                    {key === "rate" ? "%" : key === "years" ? "yr" : ""}
                  </span>
                </label>
                <input type="range" min={min} max={max} step={step} value={n}
                  aria-label={label + " slider"} aria-valuetext={format(n)}
                  style={{ backgroundSize: ((n - min) / (max - min)) * 100 + "% 7px, 100% 7px" }}
                  onChange={event => update(key === "amount" ? digits.format(event.target.valueAsNumber) : event.target.value)} />
                <div><span>{format(min)}</span><span>{format(max)}</span></div>
              </div>
            );
          })}
        </div>
        <div className="emi-summary">
          <output aria-live="polite">
            Estimated monthly EMI
            <strong>{display(emi)}</strong>
          </output>
          {invalid && <p role="alert">Enter a {invalid.label.toLowerCase()} between {invalid.format(invalid.min)} and {invalid.format(invalid.max)}.</p>}
          <dl>
            <div><dt>Total payable</dt><dd>{display(total)}</dd></div>
            <div><dt>Interest amount</dt><dd>{display(total - principal)}</dd></div>
            <div><dt>Principal amount</dt><dd>{display(principal)}</dd></div>
          </dl>
          <div className="emi-actions">
            <a className="button" href="#enquiry">Get loan help <ChevronRight size={16}/></a>
            <button type="button" className="button outline" aria-expanded={showInfo} aria-controls="emi-explanation" onClick={() => setShowInfo(!showInfo)}>
              {showInfo ? "Show less" : "Know more"} <ChevronRight size={16}/>
            </button>
          </div>
        </div>
      </div>
      <p id="emi-explanation" hidden={!showInfo}>Your EMI is the monthly payment towards both principal and interest. Multiply the monthly payment by the number of months to estimate the total payable. Subtract your original loan amount to find the total interest.</p>
      <p id="emi-info">Estimates assume a fixed interest rate and equal monthly payments. Totals use the unrounded EMI and exclude lender fees.</p>
    </div>
  );
}