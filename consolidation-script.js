/* Calculator Logic */
document.getElementById('calculateConsolidation').addEventListener('click', function() {
    const debt = parseFloat(document.getElementById('totalDebt').value);
    const currentApr = parseFloat(document.getElementById('currentApr').value) / 100;
    const newApr = parseFloat(document.getElementById('newApr').value) / 100;
    const termMonths = parseInt(document.getElementById('loanTerm').value);

    if (isNaN(debt) || isNaN(currentApr) || isNaN(newApr) || isNaN(termMonths) || debt <= 0 || termMonths <= 0) {
        alert("Please enter valid numbers in all fields.");
        return;
    }

    function getMonthlyPayment(principal, annualRate, months) {
        if (annualRate === 0) return principal / months;
        const monthlyRate = annualRate / 12;
        return (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
    }

    const newMonthlyPayment = getMonthlyPayment(debt, newApr, termMonths);
    const newTotalPaid = newMonthlyPayment * termMonths;
    const newTotalInterest = newTotalPaid - debt;

    const oldMonthlyPayment = getMonthlyPayment(debt, currentApr, termMonths);
    const oldTotalPaid = oldMonthlyPayment * termMonths;
    const oldTotalInterest = oldTotalPaid - debt;

    const interestSaved = oldTotalInterest - newTotalInterest;

    const currencyFormatter = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    });

    document.getElementById('newPayment').textContent = currencyFormatter.format(newMonthlyPayment);
    document.getElementById('newTotalInterest').textContent = currencyFormatter.format(newTotalInterest);
    
    const savingsElement = document.getElementById('interestSaved');
    if (interestSaved > 0) {
        savingsElement.textContent = currencyFormatter.format(interestSaved);
        savingsElement.classList.replace('text-red-500', 'text-emerald');
    } else {
        savingsElement.textContent = "No savings (New rate is higher)";
        savingsElement.classList.replace('text-emerald', 'text-red-500');
    }
});

/* Modal Logic */
const modalTriggers = document.querySelectorAll('.footer-modal-trigger');
const modals = document.querySelectorAll('.custom-modal');
const closeButtons = document.querySelectorAll('.modal-close');

if (modalTriggers.length > 0) {
    modalTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const modalId = trigger.getAttribute('data-modal');
            const modal = document.getElementById(modalId);
            if (modal) {
                modal.showModal();
            }
        });
    });
}

if (closeButtons.length > 0) {
    closeButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const dialog = e.target.closest('dialog');
            if (dialog) {
                dialog.close();
            }
        });
    });
}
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