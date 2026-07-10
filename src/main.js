// Main Application Script

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Components
  initFAQ();
  initStickyCTA();
  initQuiz();
});

/**
 * FAQ Accordion Setup
 */
function initFAQ() {
  const faqItems = document.querySelectorAll('.accordion-item');
  
  faqItems.forEach(item => {
    const header = item.querySelector('.accordion-header');
    header.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // Close all other items
      faqItems.forEach(otherItem => {
        otherItem.classList.remove('active');
      });
      
      // Toggle current item
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });
}

/**
 * Mobile Sticky CTA Panel Behavior
 */
function initStickyCTA() {
  const stickyCta = document.getElementById('mobile-sticky-cta');
  const heroSection = document.getElementById('hero-section');
  const quizModal = document.getElementById('quiz-modal');
  
  if (!stickyCta || !heroSection) return;

  const handleScroll = () => {
    // Only show if quiz is closed and screen is mobile, and scrolled past hero
    const isMobile = window.innerWidth < 768;
    const scrolledPastHero = window.scrollY > heroSection.offsetHeight - 100;
    const isQuizOpen = quizModal && !quizModal.classList.contains('hidden');

    if (isMobile && scrolledPastHero && !isQuizOpen) {
      stickyCta.classList.remove('translate-y-full');
      stickyCta.classList.add('translate-y-0');
    } else {
      stickyCta.classList.remove('translate-y-0');
      stickyCta.classList.add('translate-y-full');
    }
  };

  window.addEventListener('scroll', handleScroll);
  window.addEventListener('resize', handleScroll);
}

/**
 * 6-Step Eligibility Quiz Logic
 */
function initQuiz() {
  const quizModal = document.getElementById('quiz-modal');
  const openQuizBtns = document.querySelectorAll('.js-open-quiz');
  const closeQuizBtn = document.getElementById('close-quiz-btn');
  const steps = document.querySelectorAll('.quiz-step');
  const progressBar = document.getElementById('quiz-progress-bar');
  const progressText = document.getElementById('quiz-progress-text');
  const motivationText = document.getElementById('quiz-motivation-text');
  
  // Navigation elements
  const prevBtn = document.getElementById('quiz-prev-btn');
  const nextBtn = document.getElementById('quiz-next-btn');
  const footerNav = document.getElementById('quiz-footer-nav');
  
  // Input fields
  const monthlyIncomeInput = document.getElementById('monthly-income-input');
  const zipCodeInput = document.getElementById('zip-code-input');
  
  // Error elements
  const incomeError = document.getElementById('income-error');
  const zipError = document.getElementById('zip-error');

  // Loading and redirection elements
  const quizFormArea = document.getElementById('quiz-form-area');
  const quizLoadingArea = document.getElementById('quiz-loading-area');
  const loadingStatusText = document.getElementById('loading-status-text');
  const loadingProgressBar = document.getElementById('loading-progress-inner');

  let currentStepIndex = 0;
  let startedFromHero = false;
  
  // State for user responses
  const quizData = {
    loanAmount: '',
    purpose: '',
    employment: '',
    income: '',
    credit: '',
    zip: ''
  };

  const motivationMessages = {
    0: "Excellent! Checking options will not impact your credit score.",
    1: "Great start! Lenders use this to customize loan terms.",
    2: "Perfect! Matching with best interest filters...",
    3: "Halfway there! Lenders verify income parameters.",
    4: "Almost done! Pre-qualifications map directly to credit range.",
    5: "Last step! Checking local state eligibility."
  };

  // Hero Card Selector Interactions
  const heroOptionBtns = document.querySelectorAll('.hero-option-btn');
  const heroSubmitBtn = document.getElementById('hero-submit-btn');

  heroOptionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Clear previous hero selections
      heroOptionBtns.forEach(opt => {
        opt.classList.remove('selected', 'border-blue-600', 'bg-blue-50/20');
        opt.classList.add('border-slate-200', 'bg-slate-50/50');
      });

      // Highlight selected hero button
      btn.classList.add('selected', 'border-blue-600', 'bg-blue-50/20');
      btn.classList.remove('border-slate-200', 'bg-slate-50/50');

      // Save amount
      quizData.loanAmount = btn.getAttribute('data-value');
      
      // Pre-select the corresponding option in step 1 of the modal
      const modalAmountOptions = document.querySelectorAll('#loan-amount-options .quiz-option');
      modalAmountOptions.forEach(opt => {
        if (opt.getAttribute('data-value') === quizData.loanAmount) {
          opt.classList.add('selected');
        } else {
          opt.classList.remove('selected');
        }
      });

      // Activate Hero submit button
      if (heroSubmitBtn) {
        heroSubmitBtn.disabled = false;
        heroSubmitBtn.classList.remove('opacity-50', 'cursor-not-allowed', 'select-none');
        heroSubmitBtn.classList.add('animate-cta-pulse');
      }
    });
  });

  if (heroSubmitBtn) {
    heroSubmitBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (!quizData.loanAmount) return;
      
      startedFromHero = true;
      if (quizModal) {
        quizModal.classList.remove('hidden');
        document.body.classList.add('overflow-hidden');
        const stickyCta = document.getElementById('mobile-sticky-cta');
        if (stickyCta) {
          stickyCta.classList.remove('translate-y-0');
          stickyCta.classList.add('translate-y-full');
        }
        // Jump directly to Step 2 (Purpose Selection) since amount is already filled
        goToStep(1);
      }
    });
  }

  // Open Quiz Dialog (Standard Header / Mobile Sticky CTAs)
  openQuizBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      startedFromHero = false; // Starting fresh
      if (quizModal) {
        quizModal.classList.remove('hidden');
        document.body.classList.add('overflow-hidden');
        const stickyCta = document.getElementById('mobile-sticky-cta');
        if (stickyCta) {
          stickyCta.classList.remove('translate-y-0');
          stickyCta.classList.add('translate-y-full');
        }
        goToStep(0);
      }
    });
  });

  // Close Quiz Dialog
  if (closeQuizBtn) {
    closeQuizBtn.addEventListener('click', () => {
      if (quizModal) {
        quizModal.classList.add('hidden');
        document.body.classList.remove('overflow-hidden');
      }
    });
  }

  // Handle Option Clicks (Steps 1, 2, 3, 5 are button selects)
  setupOptionSelector('loan-amount-options', 'loanAmount');
  setupOptionSelector('purpose-options', 'purpose');
  setupOptionSelector('employment-options', 'employment');
  setupOptionSelector('credit-options', 'credit');

  function setupOptionSelector(containerId, dataKey) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const options = container.querySelectorAll('.quiz-option');
    options.forEach(option => {
      option.addEventListener('click', () => {
        // Clear previous selections in this container
        options.forEach(opt => opt.classList.remove('selected', 'flash-select'));
        
        // Add selected and flash classes
        option.classList.add('selected', 'flash-select');
        
        // Save value
        quizData[dataKey] = option.getAttribute('data-value');
        
        // Sync back to Hero buttons if selecting amount inside the modal
        if (dataKey === 'loanAmount') {
          heroOptionBtns.forEach(heroBtn => {
            if (heroBtn.getAttribute('data-value') === quizData.loanAmount) {
              heroBtn.classList.add('selected', 'border-blue-600', 'bg-blue-50/20');
              heroBtn.classList.remove('border-slate-200', 'bg-slate-50/50');
            } else {
              heroBtn.classList.remove('selected', 'border-blue-600', 'bg-blue-50/20');
              heroBtn.classList.add('border-slate-200', 'bg-slate-50/50');
            }
          });
          if (heroSubmitBtn) {
            heroSubmitBtn.disabled = false;
            heroSubmitBtn.classList.remove('opacity-50', 'cursor-not-allowed', 'select-none');
            heroSubmitBtn.classList.add('animate-cta-pulse');
          }
        }

        // Auto-advance after small responsive UX delay
        setTimeout(() => {
          advanceStep();
        }, 220);
      });
    });
  }

  // Manual next button trigger
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (validateCurrentStep()) {
        advanceStep();
      }
    });
  }

  // Manual prev button trigger
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentStepIndex > 0) {
        // If started from Hero, and hitting back on Step 2 (Index 1), take them back to Step 1
        goToStep(currentStepIndex - 1);
      }
    });
  }

  // Restrict inputs to numbers only
  if (monthlyIncomeInput) {
    monthlyIncomeInput.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/\D/g, '');
      if (incomeError) incomeError.classList.add('hidden');
    });
  }

  if (zipCodeInput) {
    zipCodeInput.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/\D/g, '').substring(0, 5);
      if (zipError) zipError.classList.add('hidden');
    });
  }

  function advanceStep() {
    if (currentStepIndex < steps.length - 1) {
      goToStep(currentStepIndex + 1);
    } else {
      // Last step submitted - ZIP code validated, proceed to loading
      submitQuiz();
    }
  }

  function goToStep(index) {
    // Hide all steps
    steps.forEach(step => step.classList.remove('active'));
    
    // Show target step
    steps[index].classList.add('active');
    currentStepIndex = index;

    // Update Progress Bar
    const progressPercent = Math.round(((index) / (steps.length)) * 100);
    if (progressBar) progressBar.style.width = `${progressPercent}%`;
    if (progressText) progressText.innerText = `Step ${index + 1} of ${steps.length}`;

    // Update Motivational Micro-copy
    if (motivationText && motivationMessages[index]) {
      motivationText.innerText = motivationMessages[index];
    }

    // Auto-focus inputs on manual stages for frictionless keyboard triggers
    if (index === 3) { // Monthly Income
      setTimeout(() => {
        if (monthlyIncomeInput) monthlyIncomeInput.focus();
      }, 350);
    } else if (index === 5) { // ZIP Code
      setTimeout(() => {
        if (zipCodeInput) zipCodeInput.focus();
      }, 350);
    }

    // Update Footer Navigation Visibility
    // Show Prev button on all steps except Step 1 (unless started from Hero, where Step 2 is the entry step)
    if (index > 0) {
      prevBtn.classList.remove('invisible');
    } else {
      prevBtn.classList.add('invisible');
    }

    // Next button is only visible/required for manual steps (Step 4: Income, Step 6: ZIP)
    const isManualStep = (index === 3 || index === 5);
    if (isManualStep) {
      nextBtn.classList.remove('hidden');
      if (index === 5) {
        nextBtn.innerHTML = 'Find My Offers <svg class="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>';
      } else {
        nextBtn.innerHTML = 'Continue <svg class="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>';
      }
    } else {
      nextBtn.classList.add('hidden');
    }
  }

  function validateCurrentStep() {
    if (currentStepIndex === 3) {
      // Validate Income
      const incomeVal = monthlyIncomeInput.value.trim();
      if (!incomeVal || parseInt(incomeVal, 10) <= 0) {
        if (incomeError) {
          incomeError.innerText = 'Please enter a valid monthly income greater than $0';
          incomeError.classList.remove('hidden');
        }
        return false;
      }
      quizData.income = incomeVal;
      return true;
    }

    if (currentStepIndex === 5) {
      // Validate ZIP Code
      const zipVal = zipCodeInput.value.trim();
      const zipRegex = /^\d{5}$/;
      if (!zipRegex.test(zipVal)) {
        if (zipError) {
          zipError.innerText = 'Please enter a valid 5-digit ZIP code';
          zipError.classList.remove('hidden');
        }
        return false;
      }
      quizData.zip = zipVal;
      return true;
    }

    return true;
  }

  function submitQuiz() {
    // Hide forms, show loading layout
    if (quizFormArea) quizFormArea.classList.add('hidden');
    if (footerNav) footerNav.classList.add('hidden');
    if (closeQuizBtn) closeQuizBtn.classList.add('hidden');
    if (quizLoadingArea) quizLoadingArea.classList.remove('hidden');

    const loadingStates = [
      { text: "Securing connection...", duration: 600, progress: 15 },
      { text: "Analyzing matching options from 45+ loan partners...", duration: 800, progress: 40 },
      { text: "Verifying credit range guidelines...", duration: 700, progress: 65 },
      { text: "Checking regional availability in ZIP code " + quizData.zip + "...", duration: 800, progress: 85 },
      { text: "Matching successful! Building personalized dashboard...", duration: 600, progress: 100 }
    ];

    let stateIndex = 0;
    
    function runLoadingAnimation() {
      if (stateIndex < loadingStates.length) {
        const currentState = loadingStates[stateIndex];
        if (loadingStatusText) loadingStatusText.innerText = currentState.text;
        if (loadingProgressBar) loadingProgressBar.style.width = `${currentState.progress}%`;
        
        setTimeout(() => {
          stateIndex++;
          runLoadingAnimation();
        }, currentState.duration);
      } else {
        redirectToOffers();
      }
    }

    runLoadingAnimation();
  }

  function redirectToOffers() {
    const searchParams = new URLSearchParams();
    searchParams.append('amount', quizData.loanAmount);
    searchParams.append('purpose', quizData.purpose);
    searchParams.append('employment', quizData.employment);
    searchParams.append('income', quizData.income);
    searchParams.append('credit', quizData.credit);
    searchParams.append('zip', quizData.zip);

    window.location.href = `./offers.html?${searchParams.toString()}`;
  }
}
