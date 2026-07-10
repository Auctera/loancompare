// Offers Logic

document.addEventListener('DOMContentLoaded', () => {
  renderOffers();
});

function renderOffers() {
  const params = new URLSearchParams(window.location.search);
  
  const amountStr = params.get('amount') || '10000-20000';
  const purpose = params.get('purpose') || 'consolidation';
  const credit = params.get('credit') || 'good';
  const zip = params.get('zip') || '10001';

  // Parse loan amount midpoints for payments calculation
  let amount = 10000;
  const amountMap = {
    '2000-5000': 3500,
    '5000-10000': 7500,
    '10000-20000': 15000,
    '20000-35000': 27500,
    '35000-50000': 42500
  };
  if (amountMap[amountStr]) {
    amount = amountMap[amountStr];
  }

  // Display User Selection Summary
  const summaryText = document.getElementById('user-summary-text');
  if (summaryText) {
    const formattedAmount = amount.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
    const formattedPurpose = purpose.replace('-', ' ').replace(/\b\w/g, c => c.toUpperCase());
    summaryText.innerText = `Matching options for ${formattedAmount} for ${formattedPurpose} (ZIP: ${zip})`;
  }

  // Generate dynamic partner offers based on credit tier
  const partners = [
    {
      name: "Sofi",
      logoClass: "bg-blue-600 text-white",
      logoInitials: "SF",
      rating: "4.8",
      aprRanges: { excellent: "7.99% - 14.49%", good: "8.99% - 18.24%", fair: "12.49% - 24.99%", poor: "18.99% - 32.99%" },
      terms: "36 - 84 Months",
      features: ["$0 Origination Fees", "Same-Day Funding Available", "Unsecured Personal Loans"],
      badge: "Best for High Credit",
      link: "https://www.sofi.com/personal-loans/"
    },
    {
      name: "Upstart",
      logoClass: "bg-orange-500 text-white",
      logoInitials: "UP",
      rating: "4.6",
      aprRanges: { excellent: "8.49% - 15.99%", good: "10.24% - 22.49%", fair: "13.99% - 29.99%", poor: "19.99% - 35.99%" },
      terms: "36 - 60 Months",
      features: ["Considers Education & Job History", "Accepts Fair/Poor Credit", "No Prepayment Penalty"],
      badge: "Easiest Approval Path",
      link: "https://www.upstart.com/personal-loans"
    },
    {
      name: "LendingClub",
      logoClass: "bg-slate-800 text-white",
      logoInitials: "LC",
      rating: "4.5",
      aprRanges: { excellent: "8.99% - 17.99%", good: "11.49% - 24.99%", fair: "14.99% - 32.49%", poor: "21.99% - 35.99%" },
      terms: "36 - 60 Months",
      features: ["Co-Signer Option Available", "Flexible Payment Schedules", "Top Rated Peer Network"],
      badge: "Most Flexible Terms",
      link: "https://www.lendingclub.com/loans/personal-loans"
    }
  ];

  const offersContainer = document.getElementById('offers-container');
  if (!offersContainer) return;

  offersContainer.innerHTML = '';

  partners.forEach(partner => {
    // Select APR bracket based on credit
    const apr = partner.aprRanges[credit] || partner.aprRanges['good'];
    
    // Estimate monthly payment based on APR midpoint
    const aprNum = parseFloat(apr.split(' ')[0]) / 100;
    const monthlyRate = aprNum / 12;
    const termsMonths = 36;
    
    // Amortization formula
    const estPayment = (amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -termsMonths));
    const formattedPayment = estPayment.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

    const cardHtml = `
      <div class="glass-panel p-6 rounded-3xl shadow-lg border border-slate-200/80 hover:shadow-xl hover:border-blue-200 transition-all duration-300 relative overflow-hidden flex flex-col md:flex-row items-center md:items-stretch justify-between gap-6">
        
        <!-- Partner Logo and Rating -->
        <div class="flex items-center space-x-4 md:w-1/4">
          <div class="w-14 h-14 rounded-2xl ${partner.logoClass} flex items-center justify-center font-bold text-xl font-outfit shadow-md">
            ${partner.logoInitials}
          </div>
          <div>
            <h3 class="font-extrabold text-lg font-outfit text-slate-900">${partner.name}</h3>
            <div class="flex items-center space-x-1 mt-0.5">
              <svg class="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
              <span class="text-sm font-bold text-slate-700">${partner.rating}</span>
              <span class="text-[10px] text-slate-400 font-semibold uppercase">Rating</span>
            </div>
          </div>
        </div>

        <!-- Loan Terms & Rates -->
        <div class="grid grid-cols-2 md:grid-cols-3 gap-4 md:w-2/4 border-y md:border-y-0 md:border-x border-slate-100 py-4 md:py-0 md:px-6 items-center">
          <div>
            <span class="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Est. APR</span>
            <span class="text-base sm:text-lg font-extrabold text-emerald-600 font-outfit">${apr}</span>
          </div>
          <div>
            <span class="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Est. Monthly</span>
            <span class="text-base sm:text-lg font-extrabold text-slate-800 font-outfit">${formattedPayment}/mo</span>
            <span class="block text-[9px] text-slate-400">Calculated for ${termsMonths} mos</span>
          </div>
          <div class="col-span-2 md:col-span-1">
            <span class="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Terms Offered</span>
            <span class="text-sm font-semibold text-slate-700">${partner.terms}</span>
          </div>
        </div>

        <!-- Features & Action -->
        <div class="flex flex-col justify-between items-center md:items-end gap-4 md:w-1/4">
          <div class="text-center md:text-right hidden sm:block">
            <span class="inline-block text-[9px] bg-blue-50 text-blue-600 border border-blue-100 font-bold uppercase px-2 py-0.5 rounded-full mb-1">${partner.badge}</span>
            <ul class="text-[10px] text-slate-500 space-y-0.5">
              ${partner.features.map(f => `<li>• ${f}</li>`).join('')}
            </ul>
          </div>
          <a href="${partner.link}" target="_blank" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-center text-sm py-3 px-5 rounded-xl transition shadow-md shadow-blue-500/10 font-outfit flex items-center justify-center space-x-1">
            <span>Claim Offer</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
          </a>
        </div>
      </div>
    `;
    
    offersContainer.innerHTML += cardHtml;
  });
}
