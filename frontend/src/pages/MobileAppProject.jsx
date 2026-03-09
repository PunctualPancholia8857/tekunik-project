import React, { useState } from "react";
import usePageMeta from "../hooks/usePageMeta";
import { createMobileProjectDraft, updateMobileProjectStep, finalizeMobileProject } from "../services/api";

const TOTAL_STEPS = 6;

const ReviewRow = ({ label, value }) => {
  if (!value || (Array.isArray(value) && value.length === 0)) return null;
  return (
    <div className="flex flex-col sm:flex-row sm:items-start py-2 border-b border-slate-100 last:border-0">
      <span className="text-xs font-bold text-slate-500 uppercase tracking-wide w-44 shrink-0 mb-1 sm:mb-0 sm:pt-0.5">{label}</span>
      <span className="text-sm font-medium text-slate-800">{Array.isArray(value) ? value.join(", ") : value}</span>
    </div>
  );
};

const ReviewSection = ({ title, stepNum, onEdit, children }) => (
  <div className="border border-slate-200 rounded-2xl overflow-hidden">
    <div className="flex justify-between items-center bg-slate-50 px-5 py-3 border-b border-slate-200">
      <span className="font-bold text-slate-700 text-sm">{title}</span>
      <button
        type="button"
        onClick={() => onEdit(stepNum)}
        className="text-xs font-bold text-brand-green hover:text-brand-cyan transition px-3 py-1 border border-brand-green hover:border-brand-cyan rounded-lg"
      >
        ✏️ Edit
      </button>
    </div>
    <div className="px-5 py-3 space-y-0">{children}</div>
  </div>
);

export default function MobileAppProject() {
  usePageMeta('Mobile App Project', 'Plan your mobile app project with Tekunik — step-by-step intake form.');
  const [step, setStep] = useState(1);
  const [projectId, setProjectId] = useState(null);
  const [showAdvice, setShowAdvice] = useState(false);
  const [status, setStatus] = useState({ loading: false, success: false, error: null });
  const [form, setForm] = useState({
    // Step 1: Identity & Constraints
    name: "", company: "", email: "", mobile: "", budget: "", deadline: "",
    // Step 2: App Core
    summary: "", parts: [], platforms: "", orientation: "",
    // Step 3: Strategy
    targetUsers: "", objectives: "", phases: "", freePaid: "",
    // Step 4: Technical (The "Yes" Logic)
    backend: "", tech: "", host: "", hostProvider: "",
    payment: "", thirdParty: [],
    // Step 5: Final
    appStoreLaunch: "", maintenance: "", extra: ""
  });

  // 1. Mobile-Specific Advice Engine
  const getExpertAdvice = () => {
    const advice = [];
    if (form.platforms === "Both") advice.push("• Strategy: For both iOS & Android, we recommend Flutter or React Native to save 40% on development costs.");
    if (form.phases === "MVP (Minimum Viable Product)") advice.push("• MVP Tip: Focus only on 1 core feature to launch faster and gather user feedback.");
    if (form.payment === "Yes") advice.push("• Security: Since you need payments, we'll implement PCI-compliant encryption for user data.");
    if (form.freePaid === "Paid App") advice.push("• Monetization: Remember that Apple and Google take a 15-30% commission on app store purchases.");
    return advice;
  };

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    if (type === "checkbox") {
      let arr = [...(form[name] || [])];
      if (checked) arr.push(value);
      else arr = arr.filter((v) => v !== value);
      setForm((prev) => ({ ...prev, [name]: arr }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Saves current step data to MongoDB, then advances
  const handleNext = async () => {
    setStatus({ loading: true, success: false, error: null });
    try {
      if (step === 1) {
        if (!form.name || !form.email || !form.mobile) {
          setStatus({ loading: false, success: false, error: 'Please fill in Name, Email, and Mobile.' });
          return;
        }
        const { name, company, email, mobile, budget, deadline } = form;
        if (!projectId) {
          const result = await createMobileProjectDraft({ name, company, email, mobile, budget, deadline });
          setProjectId(result.data._id);
        } else {
          await updateMobileProjectStep(projectId, { name, company, email, mobile, budget, deadline });
        }
      } else if (step === 2) {
        const { summary, parts, platforms, orientation } = form;
        await updateMobileProjectStep(projectId, { summary, parts, platforms, orientation });
      } else if (step === 3) {
        const { targetUsers, objectives, phases, freePaid } = form;
        await updateMobileProjectStep(projectId, { targetUsers, objectives, phases, freePaid });
      } else if (step === 4) {
        const { backend, tech, host, hostProvider, payment, thirdParty } = form;
        await updateMobileProjectStep(projectId, { backend, tech, host, hostProvider, payment, thirdParty });
      } else if (step === 5) {
        const { appStoreLaunch, maintenance, extra } = form;
        await updateMobileProjectStep(projectId, { appStoreLaunch, maintenance, extra });
      }
      setStatus({ loading: false, success: false, error: null });
      setStep((s) => s + 1);
    } catch (err) {
      setStatus({ loading: false, success: false, error: err.message || 'Failed to save. Please try again.' });
    }
  };

  const prevStep = () => setStep((s) => s - 1);
  const goToStep = (n) => setStep(n);

  // Styling Helpers
  const inputClass = "w-full mt-1 border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-brand-cyan focus:border-brand-cyan outline-none transition-all";
  const labelClass = "block text-sm font-bold text-slate-700 mb-1";
  const sectionClass = "space-y-6 animate-in fade-in duration-500";

  return (
    <div className="min-h-screen bg-slate-50 py-25 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">

        {/* Progress Header */}
        <div className="bg-brand-green p-8 text-white">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-black tracking-tight uppercase">Mobile Project Intake</h1>
            <span className="bg-brand-green/60 px-3 py-1 rounded-full text-xs font-bold tracking-widest">STEP {step} OF {TOTAL_STEPS}</span>
          </div>
          <p className="text-white/80 my-3 text-sm uppercase font-bold tracking-widest">
            {["Basic Info", "App Core", "Strategy", "Technical", "Final Details", "Review"][step - 1]} — {Math.round((step / TOTAL_STEPS) * 100)}% Completed
          </p>
          <div className="w-full bg-black/10 h-2 rounded-full">
            <div
              className="bg-white h-2 rounded-full transition-all duration-700"
              style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
            ></div>
          </div>
        </div>

        <form onSubmit={async (e) => {
          e.preventDefault();
          setStatus({ loading: true, success: false, error: null });
          try {
            await finalizeMobileProject(projectId);
            setStatus({ loading: false, success: true, error: null });
            setForm({ name: "", company: "", email: "", mobile: "", budget: "", deadline: "", summary: "", parts: [], platforms: "", orientation: "", targetUsers: "", objectives: "", phases: "", freePaid: "", backend: "", tech: "", host: "", hostProvider: "", payment: "", thirdParty: [], appStoreLaunch: "", maintenance: "", extra: "" });
            setProjectId(null);
            setStep(1);
            setTimeout(() => setStatus(prev => ({ ...prev, success: false })), 5000);
          } catch (err) {
            setStatus({ loading: false, success: false, error: err.message || 'Failed to submit. Please try again.' });
          }
        }} className="p-8 md:p-12">

          {/* STEP 1: CONTACT & BUDGET */}
          {step === 1 && (
            <div className={sectionClass}>
              <h2 className="text-xl font-bold text-slate-800 border-b pb-2">Step 1: Basic Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className={labelClass}>Full Name *</label><input name="name" onChange={handleChange} value={form.name} className={inputClass} placeholder="John Doe" /></div>
                <div><label className={labelClass}>Email *</label><input name="email" type="email" onChange={handleChange} value={form.email} className={inputClass} placeholder="john@company.com" /></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className={labelClass}>Company Name</label><input name="company" onChange={handleChange} value={form.company} className={inputClass} /></div>
                <div><label className={labelClass}>Mobile *</label><input name="mobile" onChange={handleChange} value={form.mobile} className={inputClass} /></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className={labelClass}>App Budget ($)</label><input name="budget" type="number" onChange={handleChange} value={form.budget} className={inputClass} placeholder="e.g. 10000" /></div>
                <div><label className={labelClass}>Target Launch Date</label><input name="deadline" type="date" onChange={handleChange} value={form.deadline} className={inputClass} /></div>
              </div>
            </div>
          )}

          {/* STEP 2: APP FUNDAMENTALS */}
          {step === 2 && (
            <div className={sectionClass}>
              <h2 className="text-xl font-bold text-slate-800 border-b pb-2">Step 2: App Core</h2>
              <div>
                <label className={labelClass}>Summarize your app idea</label>
                <textarea name="summary" onChange={handleChange} value={form.summary} className={inputClass} rows="3" placeholder="What does the app do?" />
              </div>

              <div>
                <label className={labelClass}>Target Platforms</label>
                <div className="flex gap-6 mt-2">
                  {["iOS", "Android", "Both"].map(plat => (
                    <label key={plat} className="flex items-center cursor-pointer">
                      <input type="radio" name="platforms" value={plat} onChange={handleChange} checked={form.platforms === plat} className="mr-2 w-4 h-4 text-brand-green" />
                      {plat}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className={labelClass}>Scope of Work (Select all needed)</label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {["UI Design", "UX Research", "App Development", "App Store Launch", "Training"].map((item) => (
                    <label key={item} className="flex items-center p-3 border rounded-xl hover:bg-slate-50 cursor-pointer">
                      <input type="checkbox" name="parts" value={item} onChange={handleChange} checked={form.parts.includes(item)} className="mr-3 w-4 h-4 text-brand-green" />
                      <span className="text-sm font-medium">{item}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: STRATEGY & USERS */}
          {step === 3 && (
            <div className={sectionClass}>
              <h2 className="text-xl font-bold text-slate-800 border-b pb-2">Step 3: Business Strategy</h2>
              <div>
                <label className={labelClass}>Who are the target users?</label>
                <input name="targetUsers" onChange={handleChange} value={form.targetUsers} className={inputClass} placeholder="e.g. Small business owners, Students" />
              </div>

              <div>
                <label className={labelClass}>Development Phase</label>
                <select name="phases" onChange={handleChange} value={form.phases} className={inputClass}>
                  <option value="">Select Phase</option>
                  <option value="MVP (Minimum Viable Product)">MVP (Core features only)</option>
                  <option value="Full Version">Full Scale Application</option>
                  <option value="Redesign">Existing App Redesign</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>App Pricing Model</label>
                <div className="flex gap-6 mt-2">
                  {["Free App", "Paid App", "Subscription Based"].map(model => (
                    <label key={model} className="flex items-center cursor-pointer">
                      <input type="radio" name="freePaid" value={model} onChange={handleChange} checked={form.freePaid === model} className="mr-2 w-4 h-4" />
                      {model}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: TECHNICAL BRANCHING */}
          {step === 4 && (
            <div className={sectionClass}>
              <h2 className="text-xl font-bold text-slate-800 border-b pb-2">Step 4: Technical Specs</h2>

              {/* Backend Branch */}
              <div className="space-y-4">
                <label className={labelClass}>Do you need custom Backend/API development?</label>
                <div className="flex gap-6">
                  <label className="flex items-center"><input type="radio" name="backend" value="Yes" onChange={handleChange} checked={form.backend === "Yes"} className="mr-2" /> Yes</label>
                  <label className="flex items-center"><input type="radio" name="backend" value="No" onChange={handleChange} checked={form.backend === "No"} className="mr-2" /> No</label>
                </div>
                {form.backend === "Yes" && (
                  <div className="p-4 bg-brand-cyan/10 border-l-4 border-brand-cyan rounded-r-xl animate-in slide-in-from-left-2">
                    <label className={labelClass}>Preferred Backend Tech (if any)</label>
                    <input name="tech" onChange={handleChange} value={form.tech} className={inputClass} placeholder="e.g. Node.js, Firebase, Python" />
                  </div>
                )}
              </div>

              {/* Payment Branch */}
              <div className="space-y-4">
                <label className={labelClass}>Do you need Payment Integration?</label>
                <div className="flex gap-6">
                  <label className="flex items-center"><input type="radio" name="payment" value="Yes" onChange={handleChange} checked={form.payment === "Yes"} className="mr-2" /> Yes</label>
                  <label className="flex items-center"><input type="radio" name="payment" value="No" onChange={handleChange} checked={form.payment === "No"} className="mr-2" /> No</label>
                </div>
                {form.payment === "Yes" && (
                  <div className="p-4 bg-brand-cyan/10 border-l-4 border-brand-cyan rounded-r-xl animate-in slide-in-from-left-2">
                    <label className={labelClass}>Preferred Payment Gateways</label>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {["Stripe", "Apple Pay", "Google Pay", "Razorpay"].map(item => (
                        <label key={item} className="flex items-center text-sm"><input type="checkbox" name="thirdParty" value={item} onChange={handleChange} checked={form.thirdParty.includes(item)} className="mr-2" /> {item}</label>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 5: FINAL & ADVICE */}
          {step === 5 && (
            <div className={sectionClass}>
              <h2 className="text-xl font-bold text-slate-800 border-b pb-2">Step 5: Final Review</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Need help with App Store Launch?</label>
                  <select name="appStoreLaunch" onChange={handleChange} value={form.appStoreLaunch} className={inputClass}>
                    <option value="">Select Option</option>
                    <option value="Yes">Yes, handle everything</option>
                    <option value="No">No, I have my own accounts</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Monthly Maintenance?</label>
                  <select name="maintenance" onChange={handleChange} value={form.maintenance} className={inputClass}>
                    <option value="">Select Option</option>
                    <option value="Yes">Yes, I need support</option>
                    <option value="No">No, one-time build</option>
                  </select>
                </div>
              </div>

              {/* SMART ADVICE PANEL */}
              <div className="mt-8 bg-brand-green rounded-2xl p-6 text-white shadow-lg">
                <button
                  type="button"
                  onClick={() => setShowAdvice(!showAdvice)}
                  className="w-full flex justify-between items-center font-bold text-lg"
                >
                  <span>💡 Mobile Expert Recommendations</span>
                  <span>{showAdvice ? "▲" : "▼"}</span>
                </button>
                {showAdvice && (
                  <div className="mt-4 space-y-3 pt-4 border-t border-brand-green/40 animate-in slide-in-from-top-2">
                    {getExpertAdvice().length > 0 ? (
                      getExpertAdvice().map((item, i) => <p key={i} className="text-sm font-medium bg-brand-green/50 p-3 rounded-lg">{item}</p>)
                    ) : (
                      <p className="text-sm italic opacity-80">Provide more details about platforms and payments for custom tips.</p>
                    )}
                  </div>
                )}
              </div>

              <textarea name="extra" onChange={handleChange} value={form.extra} className={inputClass} rows="3" placeholder="Any final thoughts or specific features?" />
            </div>
          )}

          {/* STEP 6: REVIEW & CONFIRM */}
          {step === 6 && (
            <div className={sectionClass}>
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-brand-green/10 rounded-full mb-3">
                  <span className="text-2xl">📋</span>
                </div>
                <h2 className="text-2xl font-black text-slate-800">Review Your Submission</h2>
                <p className="text-slate-500 text-sm mt-1">Everything looks good? Click <strong>Confirm & Submit</strong> — or hit <strong>Edit</strong> on any section to make changes.</p>
              </div>

              <div className="space-y-4">
                <ReviewSection title="Step 1 — Basic Information" stepNum={1} onEdit={goToStep}>
                  <ReviewRow label="Name" value={form.name} />
                  <ReviewRow label="Email" value={form.email} />
                  <ReviewRow label="Company" value={form.company} />
                  <ReviewRow label="Mobile" value={form.mobile} />
                  <ReviewRow label="Budget" value={form.budget ? `$${form.budget}` : null} />
                  <ReviewRow label="Launch Date" value={form.deadline} />
                </ReviewSection>

                <ReviewSection title="Step 2 — App Core" stepNum={2} onEdit={goToStep}>
                  <ReviewRow label="App Summary" value={form.summary} />
                  <ReviewRow label="Platforms" value={form.platforms} />
                  <ReviewRow label="Scope of Work" value={form.parts} />
                </ReviewSection>

                <ReviewSection title="Step 3 — Business Strategy" stepNum={3} onEdit={goToStep}>
                  <ReviewRow label="Target Users" value={form.targetUsers} />
                  <ReviewRow label="Dev Phase" value={form.phases} />
                  <ReviewRow label="Pricing Model" value={form.freePaid} />
                </ReviewSection>

                <ReviewSection title="Step 4 — Technical Specs" stepNum={4} onEdit={goToStep}>
                  <ReviewRow label="Custom Backend" value={form.backend} />
                  <ReviewRow label="Backend Tech" value={form.tech} />
                  <ReviewRow label="Payment Integration" value={form.payment} />
                  <ReviewRow label="Payment Gateways" value={form.thirdParty} />
                </ReviewSection>

                <ReviewSection title="Step 5 — Final Details" stepNum={5} onEdit={goToStep}>
                  <ReviewRow label="App Store Launch" value={form.appStoreLaunch} />
                  <ReviewRow label="Maintenance" value={form.maintenance} />
                  <ReviewRow label="Extra Notes" value={form.extra} />
                </ReviewSection>
              </div>

              <div className="mt-6 p-4 bg-brand-green/5 border border-brand-green/20 rounded-2xl text-sm text-slate-600">
                ✅ By submitting, you confirm all the above information is correct. Our team will contact you within <strong>24 hours</strong>.
              </div>
            </div>
          )}

          {/* STATUS MESSAGES */}
          {status.error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium">{status.error}</div>
          )}
          {status.success && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm font-semibold">🎉 Your mobile app project has been submitted successfully! We'll get back to you soon.</div>
          )}

          {/* NAVIGATION */}
          <div className="flex justify-between items-center mt-12 pt-8 border-t border-slate-100">
            {step > 1 && (
              <button type="button" onClick={prevStep} className="text-slate-500 font-bold hover:text-slate-800 transition px-4 py-2">
                ← Back
              </button>
            )}
            <div className="ml-auto">
              {step < 5 && (
                <button type="button" onClick={handleNext} disabled={status.loading} className={`bg-brand-green text-white px-8 py-3 rounded-xl font-bold hover:bg-brand-cyan shadow-lg transition active:scale-95 ${status.loading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  {status.loading ? 'Saving...' : 'Next Step →'}
                </button>
              )}
              {step === 5 && (
                <button type="button" onClick={handleNext} disabled={status.loading} className={`bg-brand-green text-white px-8 py-3 rounded-xl font-bold hover:bg-brand-cyan shadow-lg transition active:scale-95 ${status.loading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  {status.loading ? 'Saving...' : 'Review & Confirm →'}
                </button>
              )}
              {step === 6 && (
                <button
                  type="submit"
                  disabled={status.loading}
                  className={`bg-green-600 text-white px-10 py-3 rounded-xl font-bold shadow-lg transition active:scale-95 ${status.loading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-green-700'}`}
                >
                  {status.loading ? 'Submitting...' : '✅ Confirm & Submit'}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}