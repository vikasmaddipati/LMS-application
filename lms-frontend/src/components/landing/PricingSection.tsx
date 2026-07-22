// src/components/landing/PricingSection.tsx
import React from "react";
import { FaCheck } from "react-icons/fa";

const plans = [
  {
    name: "Starter",
    price: "$0",
    description: "Perfect for small teams and independent educators.",
    features: ["Up to 100 Active Users", "Basic Analytics", "Community Support", "1 Custom Domain"],
    buttonText: "Start for free",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$499",
    period: "/mo",
    description: "For growing organizations that need advanced features.",
    features: ["Up to 5,000 Active Users", "Advanced Analytics & Reports", "Priority Support", "Unlimited Custom Domains", "API Access"],
    buttonText: "Start Free Trial",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    description: "Dedicated infrastructure and support for large institutions.",
    features: ["Unlimited Users", "Dedicated Success Manager", "White-labeling", "Custom Integrations", "SLA Guarantee", "On-Premise Option"],
    buttonText: "Contact Sales",
    highlighted: false,
  }
];

export default function PricingSection() {
  return (
    <section id="pricing" className="py-20 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white sm:text-4xl">
            Simple, Transparent Pricing
          </h2>
          <p className="mt-4 text-xl text-gray-600 dark:text-gray-300">
            Choose the plan that best fits your organization's scale and needs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {plans.map((plan, idx) => (
            <div key={idx} className={`relative flex flex-col p-8 rounded-2xl shadow-lg transition-transform hover:-translate-y-1 ${plan.highlighted ? 'bg-primary-600 text-white border-2 border-primary-500' : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700'}`}>
              {plan.highlighted && (
                <div className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-orange-400 to-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold tracking-wide uppercase shadow-sm">
                  Most Popular
                </div>
              )}
              <h3 className="text-2xl font-bold">{plan.name}</h3>
              <p className={`mt-2 text-sm ${plan.highlighted ? 'text-primary-100' : 'text-gray-500 dark:text-gray-400'}`}>{plan.description}</p>
              
              <div className="mt-6 mb-8">
                <span className="text-5xl font-extrabold tracking-tight">{plan.price}</span>
                {plan.period && <span className={`text-xl font-medium ${plan.highlighted ? 'text-primary-200' : 'text-gray-500 dark:text-gray-400'}`}>{plan.period}</span>}
              </div>

              <ul className="flex-1 space-y-4 mb-8">
                {plan.features.map((feature, fIdx) => (
                  <li key={fIdx} className="flex items-start">
                    <FaCheck className={`shrink-0 h-5 w-5 mt-0.5 ${plan.highlighted ? 'text-primary-200' : 'text-primary-500'}`} />
                    <span className="ml-3 text-base">{feature}</span>
                  </li>
                ))}
              </ul>

              <button className={`w-full py-3 px-6 rounded-lg text-lg font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                plan.highlighted 
                  ? 'bg-white text-primary-600 hover:bg-gray-50 focus:ring-white' 
                  : 'bg-primary-50 dark:bg-gray-700 text-primary-600 dark:text-white hover:bg-primary-100 dark:hover:bg-gray-600 focus:ring-primary-500'
              }`}>
                {plan.buttonText}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
