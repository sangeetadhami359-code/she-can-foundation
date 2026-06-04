# She Can Foundation - NGO Website

A premium, highly interactive, responsive multi-page web application designed for the **She Can Foundation**, a non-governmental organization (NGO) dedicated to women's empowerment, hygiene education, and menstrual dignity. 

This website was built using standard **semantic HTML5**, **modern CSS3 (Glassmorphism & Custom Properties)**, and **Vanilla JavaScript** (without external frameworks) to demonstrate robust front-end development principles.

---

## 📂 Project Structure & File Guide

The project is organized in a clean, self-contained directory structure:

```text
She Can/
├── index.html              # Homepage (Hero, statistics counter, core campaigns)
├── about.html              # About Us (NGO mission, history, vision, and core values)
├── certificate.html        # Proof of official NGO government registration
├── donate.html             # Donation page (Impact breakdown, UPI QR code payment widget)
├── volunteer.html          # Join Us page (Multi-step interactive wizard: Money, Skill, Time)
├── contact.html            # Contact Us page (Address information, interactive enquiry form)
├── css/
│   └── style.css           # Global stylesheets (Variables, Glassmorphism, Responsive layout)
├── js/
│   └── main.js             # Client-side logic (Scroll reveal, themes, counters, forms)
└── assets/
    ├── logo.png            # She Can Foundation branding logo
    ├── society_certificate.png # Registered NGO certificate image
    ├── donate_qr.png       # UPI payment QR Code for scanning
    └── collage1.png - collage11.png # High-quality campaign imagery
```

---

## 🎨 Styling Architecture (CSS3)

The design follows a cohesive **dark/light theme** and uses a premium **glassmorphic** visual style. Key styling features include:

### 1. CSS Custom Properties (Variables)
All colors, borders, font stacks, and transit durations are configured as CSS variables in [css/style.css](file:///c:/Apps/She%20Can/css/style.css) for easy maintenance. Variables change dynamically when switching themes:
```css
:root [data-theme="dark"] {
    --color-bg: #0b0c10;
    --color-text: #f5f5f7;
    --glass-bg: rgba(25, 25, 35, 0.45);
    --glass-border: rgba(255, 255, 255, 0.08);
}
:root [data-theme="light"] {
    --color-bg: #f9f9fb;
    --color-text: #1a1a1e;
    --glass-bg: rgba(255, 255, 255, 0.65);
    --glass-border: rgba(0, 0, 0, 0.06);
}
```

### 2. Glassmorphism
Elements utilize CSS `backdrop-filter` to create translucent, frosted-glass panels over the background:
```css
.glass-card {
    background: var(--glass-bg);
    backdrop-filter: blur(12px);
    border: 1px solid var(--glass-border);
    border-radius: var(--border-radius-md);
}
```

### 3. Theme Toggle & Scroll Reveal
- **Theme Switcher**: Applies the `data-theme` attribute to the document element (`<html>`) using local storage to remember user preference.
- **Scroll Reveal**: Uses JavaScript's `IntersectionObserver` to trigger fade-in and slide-up transitions (`.reveal.active`) as sections scroll into view.

---

## ⚙️ JavaScript & Form Handling Logic ([js/main.js](file:///c:/Apps/She%20Can/js/main.js))

The application contains advanced scripting to handle validation, user state persistence, and real-time network transmissions:

### 1. Regex Input Validations
Before submitting forms, inputs are evaluated against strict regular expressions to protect against garbage data entry:

*   **Email validation**: Requires standard username, domain name, and extension formatting.
    ```javascript
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    ```
*   **Phone validation**: Validates international or domestic phone numbers between 10 and 20 digits, supporting country codes, spaces, parentheses, and dashes.
    ```javascript
    const phoneRegex = /^\+?[0-9\s\-()]{10,20}$/;
    ```

### 2. Real-Time Form Submissions (Keyless API)
Both the **Contact Form** and **Volunteer Application** are functional in real-time. Instead of traditional HTML form redirects (which reload the page), form submissions are intercepted and sent via **AJAX (Fetch API)** to the serverless mail system **FormSubmit.co**.

#### Implementation Example (Contact Form):
```javascript
const payload = {
    _subject: `Contact Form: ${subject}`,
    name: name,
    email: email,
    phone: phone,
    message: message
};

fetch(`https://formsubmit.co/ajax/sangeetadhami359@gmail.com`, {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    },
    body: JSON.stringify(payload)
})
.then(response => response.json())
.then(data => {
    if (data.success === "true" || data.success === true) {
        alert('Message successfully sent!');
        contactForm.reset();
    }
});
```

### 3. Preventing Default Page Reloads on Enter
In the **Volunteer Multi-step Wizard**, pressing the "Enter" key inside a text field could trigger native form submission, reloading the page and deleting the user's progress. 
We explicitly intercept and block the default behavior:
```javascript
// Prevent default form submission to keep users within the wizard step flow
if (wizardForm) {
    wizardForm.addEventListener('submit', (e) => {
        e.preventDefault();
    });
}
```

### 4. Interactive UX Loading State
To give users clear feedback during submission, submit buttons are disabled and display a rotating loading spinner:
*   Button HTML changes to: `Submitting Application <i class="fas fa-spinner fa-spin"></i>`
*   The button transitions back to its original state once the API response is received.

---

## 🚀 How to Run the Website Locally
1. Clone or download the project files.
2. Open terminal in the directory.
3. Run a local web server (e.g. using `python -m http.server 8000` or `npx http-server`).
4. Open your browser and navigate to `http://localhost:8000`.
