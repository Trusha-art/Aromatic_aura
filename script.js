// --- 1. Advanced Cart Functionality ---
let cart = []; // Array to store our items

// Elements (Updated with new Step 1 and Step 2 variables)
const cartIcon = document.querySelector('.cart-icon');
const cartIconText = document.querySelector('.cart-icon span');
const addToCartButtons = document.querySelectorAll('.add-to-cart');
const cartOverlay = document.getElementById('cartOverlay');
const closeCartBtn = document.getElementById('closeCart');
const cartItemsList = document.getElementById('cartItemsList');
const cartTotalElement = document.getElementById('cartTotal');
const checkoutForm = document.getElementById('checkoutForm');
const paymentRadios = document.getElementsByName('payment');
const upiDetails = document.getElementById('upiDetails');

// NEW: Step transition elements
const cartStep1 = document.getElementById('cartStep1');
const cartStep2 = document.getElementById('cartStep2');
const proceedBtn = document.getElementById('proceedToCheckoutBtn');
const backBtn = document.getElementById('backToCartBtn');

// A. Listen for clicks on 'Add to Cart'
addToCartButtons.forEach(button => {
    button.addEventListener('click', (event) => {
        // Find the specific card this button belongs to
        const card = event.target.closest('.product-card');
        
        // Grab the title and price from the HTML
        const title = card.querySelector('.product-title').textContent;
        // Remove the '₹' symbol and convert the price to a number
        const price = parseInt(card.querySelector('.product-price').textContent.replace('₹', ''));
        
        // Add the item to our cart array
        cart.push({ title, price });
        
        // Update the cart counter
        updateCartCount();
        
        // Visual feedback
        const originalText = button.textContent;
        button.textContent = 'Added!';
        setTimeout(() => button.textContent = originalText, 1500);
    });
});

// B. Update the top right Cart Counter
function updateCartCount() {
    cartIconText.textContent = `🛒 CART (${cart.length})`;
}

// C. Open the Cart Modal
cartIcon.addEventListener('click', () => {
    cartOverlay.classList.add('active');
    renderCartItems();
});

// D. Close the Cart Modal (and reset it to Step 1)
closeCartBtn.addEventListener('click', () => {
    cartOverlay.classList.remove('active');
    // Instantly reset the view back to the cart items for the next time it opens
    cartStep2.style.display = 'none';
    cartStep1.style.display = 'block';
});

// E. Render items inside the cart modal
function renderCartItems() {
    cartItemsList.innerHTML = ''; // Clear out the current list
    let total = 0;

    if (cart.length === 0) {
        cartItemsList.innerHTML = '<p class="empty-cart-message">Your cart is currently empty.</p>';
        cartTotalElement.textContent = `₹0`;
        return;
    }

    cart.forEach((item, index) => {
        total += item.price;
        
        // Create a visual row for each item
        const itemElement = document.createElement('div');
        itemElement.classList.add('cart-item');
        
        // UPDATED: Restructured this so the price is next to the name, and the trash can is on the far right
        itemElement.innerHTML = `
            <div class="item-info">
                <div class="item-name">${item.title}</div>
                <div class="item-price">₹${item.price}</div>
            </div>
            <!-- The Recycle Bin Icon Button -->
            <button class="remove-item" onclick="removeItem(${index})" title="Remove item">🗑️</button>
        `;
        cartItemsList.appendChild(itemElement);
    });

    cartTotalElement.textContent = `₹${total}`;
}

// F. Remove an item (Needs to be a global function to work with onclick)
window.removeItem = function(index) {
    cart.splice(index, 1); // Remove 1 item at the specific index
    updateCartCount();
    renderCartItems(); // Re-draw the cart
};

// G. Proceed to Checkout Button (Now with Dynamic QR Generation)
proceedBtn.addEventListener('click', () => {
    if (cart.length === 0) {
        alert("Your cart is empty! Add some candles first.");
        return;
    }
// H. Back to Cart Button
backBtn.addEventListener('click', () => {
    // Hide payment, show items
    cartStep2.style.display = 'none';
    cartStep1.style.display = 'block';
});
// I. Show/Hide UPI Input & QR Code based on radio selection
paymentRadios.forEach(radio => {
    // Changed from 'change' to 'click' for better reliability
    radio.addEventListener('click', (event) => {
        // This will print a message in your browser console to prove the click worked
        console.log("Payment option clicked:", event.target.value);
        
        if (event.target.value === 'UPI') {
            upiDetails.style.display = 'block'; // Un-hides the QR section
            document.getElementById('upiId').required = true;
        } else {
            upiDetails.style.display = 'none'; // Hides it if COD is selected
            document.getElementById('upiId').required = false;
        }
    });
});
// J. Handle Checkout Submission
checkoutForm.addEventListener('submit', (event) => {
    event.preventDefault();
    
    const selectedPayment = document.querySelector('input[name="payment"]:checked').value;
    alert(`Order placed successfully using ${selectedPayment}! Your beautifully crafted candles will be prepared shortly.`);
    
    // Clear the cart and reset everything to default
    cart = [];
    updateCartCount();
    cartOverlay.classList.remove('active');
    checkoutForm.reset();
    upiDetails.style.display = 'none';
    cartStep2.style.display = 'none';
    cartStep1.style.display = 'block';
});

    // 1. Calculate the current total
    let currentTotal = 0;
    cart.forEach(item => currentTotal += item.price);

    // 2. Generate the Dynamic UPI Link
    // ⚠️ IMPORTANT: Replace 'your_actual_upi_id@bank' with your real business UPI ID!
    const upiID = "dalaltrusha2911@okicici"; 
    const businessName = "Aromatic Aura";
    
    // This is the official UPI format that tells the banking app exactly how much to charge
    const upiLink = `upi://pay?pa=${upiID}&pn=${encodeURIComponent(businessName)}&am=${currentTotal}&cu=INR`;

    // 3. Turn the link into a QR Code using a free API
    const qrImage = document.getElementById('upiQrImage');
    if (qrImage) {
        qrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiLink)}`;
    }

    // 4. Hide items, show payment
    cartStep1.style.display = 'none';
    cartStep2.style.display = 'block';
});

// --- 3. Real Form Submission (Formspree) ---
const contactForm = document.querySelector('.contact-form');

if (contactForm) {
    contactForm.addEventListener('submit', async (event) => {
        // Prevent the page from reloading
        event.preventDefault();
        
        // Change the button text so the user knows it's thinking
        const submitBtn = contactForm.querySelector('.submit-button');
        const originalBtnText = submitBtn.textContent;
        submitBtn.textContent = 'Sending...';
        
        // Gather all the typed information
        const formData = new FormData(contactForm);
        
        try {
            // Send the data to your email!
            // ⚠️ IMPORTANT: Replace the URL below with your actual Formspree Endpoint URL ⚠️
            const response = await fetch("https://formspree.io/f/mvzydywz", {
                method: "POST",
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });
            
            if (response.ok) {
                // Success!
                alert("Thank you for reaching out to Aromatic Aura! We'll get back to you shortly.");
                contactForm.reset(); // Clear the form
            } else {
                // Formspree rejected it (usually means setup is incomplete)
                alert("Oops! There was a problem sending your message. Please try again.");
            }
        } catch (error) {
            // Internet connection issue
            alert("Oops! There was a problem connecting. Please check your internet and try again.");
        } finally {
            // Reset the button text
            submitBtn.textContent = originalBtnText;
        }
    });
}


