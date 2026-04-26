document.addEventListener('DOMContentLoaded', () => {
    
    // --- UI Elements ---
    const inputs = {
        balance: document.getElementById('balance'),
        balanceSlider: document.getElementById('balance-slider'),
        apr: document.getElementById('apr'),
        aprSlider: document.getElementById('apr-slider'),
        payment: document.getElementById('payment'),
        paymentSlider: document.getElementById('payment-slider')
    };

    const displays = {
        balance: document.getElementById('balance-display'),
        apr: document.getElementById('apr-display'),
        payment: document.getElementById('payment-display')
    };

    const results = {
        months: document.getElementById('result-months'),
        interest: document.getElementById('result-interest'),
        date: document.getElementById('result-date'),
        totalCost: document.getElementById('result-total-cost'),
        warning: document.getElementById('payment-warning')
    };

    // Currency Formatter
    const formatter = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    });

    // --- Chart Initialization ---
    const ctx = document.getElementById('payoffChart').getContext('2d');
    
    let gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(32, 191, 85, 0.5)'); 
    gradient.addColorStop(1, 'rgba(32, 191, 85, 0.0)');

    let payoffChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Remaining Balance',
                data: [],
                borderColor: '#20BF55', 
                backgroundColor: gradient,
                borderWidth: 3,
                pointBackgroundColor: '#fff',
                pointBorderColor: '#0B2545',
                pointBorderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 6,
                fill: true,
                tension: 0.4 
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#0B2545',
                    padding: 12,
                    titleFont: { family: 'Inter', size: 13 },
                    bodyFont: { family: 'Inter', size: 14, weight: 'bold' },
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return formatter.format(context.parsed.y);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: '#f1f5f9', drawBorder: false },
                    ticks: {
                        callback: function(value) { return '$' + value; },
                        color: '#64748b',
                        font: { family: 'Inter' }
                    }
                },
                x: {
                    grid: { display: false, drawBorder: false },
                    ticks: { 
                        color: '#64748b',
                        font: { family: 'Inter' },
                        maxTicksLimit: 12
                    }
                }
            },
            interaction: { mode: 'nearest', axis: 'x', intersect: false }
        }
    });

    // --- Sync Sliders and Number Inputs ---
    function syncInputs(source, target, isCurrency = false, displayTarget = null) {
        let val = parseFloat(source.value);
        target.value = val;
        if(displayTarget) {
            displayTarget.innerText = isCurrency ? formatter.format(val) : val.toFixed(2) + '%';
        }
        calculateAndUpdate();
    }

    // Bind Events
    ['balance', 'apr', 'payment'].forEach(key => {
        const isCurr = key !== 'apr';
        inputs[key].addEventListener('input', (e) => syncInputs(e.target, inputs[key + 'Slider'], isCurr, displays[key]));
        inputs[key + 'Slider'].addEventListener('input', (e) => syncInputs(e.target, inputs[key], isCurr, displays[key]));
    });

    // --- Core Calculation Logic ---
    function calculateAmortization(balance, apr, monthlyPayment) {
        const monthlyRate = (apr / 100) / 12;
        let currentBalance = balance;
        let totalInterest = 0;
        let months = 0;
        
        const balances = [currentBalance];
        const labels = ['Today'];

        if (monthlyPayment <= currentBalance * monthlyRate) {
            return { error: true };
        }

        while (currentBalance > 0 && months < 600) {
            const interestForMonth = currentBalance * monthlyRate;
            totalInterest += interestForMonth;
            currentBalance += interestForMonth;
            currentBalance -= monthlyPayment;

            if (currentBalance < 0) currentBalance = 0;
            
            months++;
            
            if(months < 60 || months % 3 === 0 || currentBalance === 0) {
                balances.push(currentBalance);
                labels.push('Mo ' + months);
            }
        }

        return { error: false, months, totalInterest, balances, labels };
    }

    function calculateAndUpdate() {
        const balance = parseFloat(inputs.balance.value);
        const apr = parseFloat(inputs.apr.value);
        const payment = parseFloat(inputs.payment.value);

        if (isNaN(balance) || isNaN(apr) || isNaN(payment)) return;

        const data = calculateAmortization(balance, apr, payment);

        if (data.error) {
            results.warning.classList.remove('hidden');
            results.months.innerText = "∞";
            results.interest.innerText = "---";
            results.date.innerText = "Never";
            results.totalCost.innerText = "---";
            
            payoffChart.data.labels = [];
            payoffChart.data.datasets[0].data = [];
            payoffChart.update();
            return;
        }

        results.warning.classList.add('hidden');

        results.months.innerText = data.months;
        results.interest.innerText = formatter.format(data.totalInterest).replace('$', '');
        results.totalCost.innerText = formatter.format(balance + data.totalInterest);

        const futureDate = new Date();
        futureDate.setMonth(futureDate.getMonth() + data.months);
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        results.date.innerText = `${monthNames[futureDate.getMonth()]} ${futureDate.getFullYear()}`;

        payoffChart.data.labels = data.labels;
        payoffChart.data.datasets[0].data = data.balances;
        payoffChart.update();
    }

    // Initial calculation
    calculateAndUpdate();
});
/* =========================================
   Modal Controller Logic
========================================= */
document.addEventListener('DOMContentLoaded', () => {
    const triggers = document.querySelectorAll('.footer-modal-trigger');
    const closeButtons = document.querySelectorAll('.modal-close');
    
    // Open targeted modal and lock background scroll
    triggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const modalId = trigger.getAttribute('data-modal');
            const modal = document.getElementById(modalId);
            if (modal) {
                modal.showModal();
                document.body.style.overflow = 'hidden'; 
            }
        });
    });

    // Close modal via 'X' button
    closeButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.custom-modal');
            if (modal) {
                modal.close();
                document.body.style.overflow = ''; 
            }
        });
    });

    // Close modal by clicking outside the box (backdrop)
    document.querySelectorAll('.custom-modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            const dialogDimensions = modal.getBoundingClientRect();
            if (
                e.clientX < dialogDimensions.left ||
                e.clientX > dialogDimensions.right ||
                e.clientY < dialogDimensions.top ||
                e.clientY > dialogDimensions.bottom
            ) {
                modal.close();
                document.body.style.overflow = '';
            }
        });
    });
});
// Tools Dropdown Click Toggle
const toolsButton = document.getElementById('tools-menu-button');
const toolsMenu = document.getElementById('tools-dropdown-menu');

if (toolsButton && toolsMenu) {
    // Toggle menu when clicking the "Tools" button
    toolsButton.addEventListener('click', function(e) {
        e.stopPropagation(); // Prevents the click from instantly closing the menu
        toolsMenu.classList.toggle('hidden');
    });

    // Close the menu automatically if the user clicks anywhere else on the screen
    document.addEventListener('click', function(e) {
        if (!toolsButton.contains(e.target) && !toolsMenu.contains(e.target)) {
            toolsMenu.classList.add('hidden');
        }
    });
}
/* Mobile Menu Toggle Logic */
const mobileMenuBtn = document.getElementById('mobile-menu-button');
const mobileMenuPanel = document.getElementById('mobile-menu-panel');
const iconMenuOpen = document.getElementById('icon-menu-open');
const iconMenuClose = document.getElementById('icon-menu-close');

if (mobileMenuBtn && mobileMenuPanel) {
    mobileMenuBtn.addEventListener('click', () => {
        // Toggle the dropdown panel
        mobileMenuPanel.classList.toggle('hidden');
        // Swap the hamburger icon with the X icon
        iconMenuOpen.classList.toggle('hidden');
        iconMenuClose.classList.toggle('hidden');
    });

    // Automatically close the mobile menu when a link inside it is clicked
    const mobileLinks = mobileMenuPanel.querySelectorAll('a');
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenuPanel.classList.add('hidden');
            iconMenuOpen.classList.remove('hidden');
            iconMenuClose.classList.add('hidden');
        });
    });
}