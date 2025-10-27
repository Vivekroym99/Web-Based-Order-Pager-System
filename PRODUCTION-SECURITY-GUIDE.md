# 🔒 Production Security Guide

**CRITICAL: Complete ALL steps before going live with real customers!**

---

## ⚠️ Current Security Issues (MUST FIX)

### 1. **Exposed Firebase Credentials** 🔴 CRITICAL
**Problem:** Firebase API keys are visible in source code
**Risk Level:** HIGH - Anyone can access your database
**Current Location:** `index.html` lines 1014-1022

**Current Code:**
```javascript
const firebaseConfig = {
    apiKey: "AIzaSyCQqIHIU4yu0GZoAVsVQPhKidJWQo9EgYE",  // ⚠️ EXPOSED
    authDomain: "order-pager-system.firebaseapp.com",
    databaseURL: "https://order-pager-system-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "order-pager-system",
    // ...
};
```

**⚠️ Note:** While Firebase API keys in client code is normal, they must be protected by Firebase Security Rules!

---

### 2. **Hardcoded PINs in Source Code** 🔴 CRITICAL
**Problem:** Worker and Admin PINs are visible to anyone
**Risk Level:** CRITICAL - Anyone can log in as admin
**Current Location:** `index.html` lines 1140-1141

**Current Code:**
```javascript
const validPins = {
    worker: '1234',  // ⚠️ VISIBLE IN SOURCE CODE
    admin: '9999'    // ⚠️ VISIBLE IN SOURCE CODE
};
```

**Impact:** Anyone viewing source code can:
- Create/delete orders
- Access analytics
- Export customer data
- Reset entire system

---

### 3. **Open Firebase Database** 🔴 CRITICAL
**Problem:** Current security rules allow anyone to read/write
**Risk Level:** CRITICAL - Anyone can modify/delete data

**Current Rules (INSECURE):**
```json
{
  "rules": {
    "orders": {
      ".read": true,   // ⚠️ ANYONE CAN READ
      ".write": true   // ⚠️ ANYONE CAN WRITE
    }
  }
}
```

---

## ✅ PRODUCTION SECURITY CHECKLIST

### Step 1: Secure Firebase Database Rules 🔥

**⏱️ Time Required:** 10 minutes
**Priority:** 🔴 CRITICAL - Do this FIRST!

#### Option A: Simple PIN Protection (Quick Fix)

Store encrypted PINs in Firebase and validate there.

**1. Create a new Firebase Realtime Database structure:**

Go to Firebase Console → Realtime Database → Add data manually:

```json
{
  "auth": {
    "pins": {
      "worker": "YOUR_SECURE_WORKER_PIN_HASH",
      "admin": "YOUR_SECURE_ADMIN_PIN_HASH"
    }
  },
  "orders": { },
  "history": { },
  "settings": { }
}
```

**2. Update Firebase Security Rules:**

```json
{
  "rules": {
    "auth": {
      "pins": {
        ".read": true,
        ".write": false
      }
    },
    "orders": {
      ".read": "auth != null || root.child('auth/publicAccess').val() == true",
      ".write": "auth != null"
    },
    "history": {
      ".read": "auth != null",
      ".write": "auth != null"
    },
    "settings": {
      ".read": "auth != null",
      ".write": "auth != null"
    },
    "lastOrderNumber": {
      ".read": "auth != null || root.child('auth/publicAccess').val() == true",
      ".write": "auth != null"
    }
  }
}
```

**⚠️ Problem with this approach:**
- PINs still need to be checked client-side
- Not truly secure for production

---

#### Option B: Firebase Authentication (RECOMMENDED) ⭐

**Best for:** Real production environments

**1. Enable Firebase Authentication:**

Go to Firebase Console → Authentication → Sign-in method → Enable:
- ✅ Email/Password
- ✅ Anonymous (for customers)

**2. Create Admin/Worker Accounts:**

Firebase Console → Authentication → Users → Add User:
- **Admin:** `admin@yourrestaurant.com` / strong password
- **Worker:** `worker@yourrestaurant.com` / strong password

**3. Add Custom Claims for Roles:**

Use Firebase Admin SDK or Cloud Functions:

```javascript
// Cloud Function example
const admin = require('firebase-admin');
admin.initializeApp();

exports.setUserRole = functions.https.onCall(async (data, context) => {
  await admin.auth().setCustomUserClaims(data.uid, {
    role: data.role  // 'admin' or 'worker'
  });
});
```

**4. Update Security Rules:**

```json
{
  "rules": {
    "orders": {
      ".read": "auth != null",
      ".write": "auth.token.role == 'worker' || auth.token.role == 'admin'",
      "$orderId": {
        ".validate": "newData.hasChildren(['status', 'created'])"
      }
    },
    "history": {
      ".read": "auth.token.role == 'admin'",
      ".write": "auth.token.role == 'admin'"
    },
    "settings": {
      ".read": "auth.token.role == 'admin' || auth.token.role == 'worker'",
      ".write": "auth.token.role == 'admin'"
    },
    "lastOrderNumber": {
      ".read": "auth != null",
      ".write": "auth.token.role == 'worker' || auth.token.role == 'admin'",
      ".validate": "newData.isNumber()"
    }
  }
}
```

**5. Update Code to Use Firebase Auth:**

Replace PIN login in `index.html` (lines 1123-1165) with:

```javascript
async function attemptLogin() {
    const email = document.getElementById('emailInput').value.trim();
    const password = document.getElementById('passwordInput').value.trim();
    const role = document.getElementById('roleSelect').value;

    try {
        // Sign in with Firebase Authentication
        const userCredential = await firebase.auth().signInWithEmailAndPassword(email, password);
        const user = userCredential.user;

        // Get custom claims to verify role
        const idTokenResult = await user.getIdTokenResult();
        const userRole = idTokenResult.claims.role;

        if (userRole !== role) {
            throw new Error('Invalid credentials for this role');
        }

        // Save session
        localStorage.setItem('pagerSession', JSON.stringify({
            role: role,
            timestamp: Date.now(),
            uid: user.uid
        }));

        // Navigate to appropriate view
        if (role === 'admin') {
            window.location.search = '?page=admin';
        } else {
            window.location.search = '?page=worker';
        }
    } catch (error) {
        showError('Login failed: ' + error.message, 'loginError');
    }
}
```

---

### Step 2: Change Default PINs (If keeping PIN system)

**⏱️ Time Required:** 2 minutes
**Priority:** 🔴 CRITICAL

**1. Edit `index.html` lines 1140-1141:**

```javascript
const validPins = {
    worker: 'YOUR_STRONG_PIN_HERE',  // Use 6+ digits
    admin: 'YOUR_STRONG_ADMIN_PIN'   // Use 6+ digits, different from worker
};
```

**2. Best Practices for PINs:**
- ✅ At least 6 digits
- ✅ No sequential numbers (123456, 111111)
- ✅ Different for each role
- ✅ Share only with trusted staff
- ❌ Don't use: 1234, 0000, 9999, birthdays

**3. Example Strong PINs:**
```javascript
const validPins = {
    worker: '847293',  // Random 6 digits
    admin: '592814'    // Different random 6 digits
};
```

---

### Step 3: Use Environment Variables (RECOMMENDED)

**⏱️ Time Required:** 15 minutes
**Priority:** 🟡 HIGH

**Why:** Keeps sensitive data out of source code

**1. Create Vercel Environment Variables:**

Go to Vercel Dashboard → Your Project → Settings → Environment Variables

Add these variables:
```
FIREBASE_API_KEY = AIzaSyCQqIHIU4yu0GZoAVsVQPhKidJWQo9EgYE
FIREBASE_AUTH_DOMAIN = order-pager-system.firebaseapp.com
FIREBASE_DATABASE_URL = https://order-pager-system-default-rtdb.europe-west1.firebasedatabase.app
FIREBASE_PROJECT_ID = order-pager-system
FIREBASE_STORAGE_BUCKET = order-pager-system.firebasestorage.app
FIREBASE_MESSAGING_SENDER_ID = 753888104109
FIREBASE_APP_ID = 1:753888104109:web:6f2399816160fa7b2a4024

WORKER_PIN = 847293
ADMIN_PIN = 592814
```

**2. Problem:** Static sites can't access environment variables directly

**3. Solution Options:**

**Option A: Build-time Injection (Requires build step)**
Use a build tool like Vite or Webpack to inject variables.

**Option B: Serverless Function (BEST for Vercel)**
Create API endpoints for sensitive operations:

Create `api/verify-pin.js`:
```javascript
export default function handler(req, res) {
  const { pin, role } = req.body;

  const validPins = {
    worker: process.env.WORKER_PIN,
    admin: process.env.ADMIN_PIN
  };

  if (pin === validPins[role]) {
    res.status(200).json({ valid: true });
  } else {
    res.status(401).json({ valid: false });
  }
}
```

Update login code to call API:
```javascript
async function attemptLogin() {
    const pin = document.getElementById('pinInput').value.trim();
    const role = document.getElementById('roleSelect').value;

    const response = await fetch('/api/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin, role })
    });

    const result = await response.json();
    if (result.valid) {
        // Login successful
    } else {
        // Login failed
    }
}
```

---

### Step 4: Enable Firebase App Check (RECOMMENDED)

**⏱️ Time Required:** 10 minutes
**Priority:** 🟡 HIGH

**What it does:** Prevents unauthorized access to Firebase from non-approved apps

**1. Enable App Check in Firebase Console:**

Firebase Console → App Check → Register your app

**2. For Web Apps:**
- Choose reCAPTCHA v3 or reCAPTCHA Enterprise
- Get site key

**3. Add to `index.html` (before Firebase init):**

```html
<!-- Add App Check SDK -->
<script src="https://www.gstatic.com/firebasejs/9.22.0/firebase-app-check-compat.js"></script>

<script>
// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize App Check
const appCheck = firebase.appCheck();
appCheck.activate(
  'YOUR_RECAPTCHA_SITE_KEY',
  true // Pass true to enable automatic background refresh
);

const database = firebase.database();
</script>
```

**4. Update Security Rules to require App Check:**

```json
{
  "rules": {
    "orders": {
      ".read": "request.auth != null && request.app != null",
      ".write": "request.auth != null && request.app != null"
    }
  }
}
```

---

### Step 5: Additional Security Headers

**⏱️ Time Required:** 5 minutes
**Priority:** 🟢 MEDIUM

Your `vercel.json` already includes basic security headers. Add these for enhanced security:

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        },
        {
          "key": "Permissions-Policy",
          "value": "camera=(), microphone=(), geolocation=()"
        },
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.gstatic.com; style-src 'self' 'unsafe-inline'; connect-src 'self' https://*.firebaseio.com https://*.googleapis.com; img-src 'self' data: https:; font-src 'self' data:;"
        }
      ]
    }
  ]
}
```

---

### Step 6: Input Validation & XSS Prevention

**⏱️ Time Required:** Already implemented! ✅
**Priority:** 🟢 LOW (Already done)

Your code already includes:
- ✅ Input sanitization (line 1196-1197)
- ✅ Integer parsing for order numbers
- ✅ Data escaping in display functions (line 1456-1459)

---

### Step 7: Rate Limiting (Optional but Recommended)

**⏱️ Time Required:** 20 minutes
**Priority:** 🟢 MEDIUM

**Prevent abuse of order creation and login attempts**

**Option A: Firebase Security Rules Rate Limiting:**

```json
{
  "rules": {
    "orders": {
      ".write": "!data.exists() && (!root.child('rateLimiting/' + auth.uid).exists() || root.child('rateLimiting/' + auth.uid).val() < now - 1000)"
    },
    "rateLimiting": {
      "$uid": {
        ".write": "auth.uid == $uid",
        ".validate": "newData.isNumber()"
      }
    }
  }
}
```

**Option B: Vercel Edge Middleware:**

Create `middleware.js`:
```javascript
import { rateLimiter } from '@/lib/rate-limiter';

export async function middleware(request) {
  const ip = request.ip ?? '127.0.0.1';
  const { success } = await rateLimiter.limit(ip);

  if (!success) {
    return new Response('Too many requests', { status: 429 });
  }
}
```

---

## 📋 FINAL PRE-PRODUCTION CHECKLIST

Before launching to real customers, verify:

### Firebase Security
- [ ] Firebase Security Rules updated (no open read/write)
- [ ] Firebase Authentication enabled (if using Option B)
- [ ] Firebase App Check enabled
- [ ] Test that anonymous users can't write to database
- [ ] Test that only authenticated users can create orders

### Authentication
- [ ] Default PINs changed from 1234/9999
- [ ] PINs are 6+ digits
- [ ] PINs are stored securely (not in source code)
- [ ] Session timeout is reasonable (8 hours)
- [ ] Test login with wrong PINs (should fail)

### Code Security
- [ ] Remove console.log statements with sensitive data
- [ ] Verify input validation on all user inputs
- [ ] Test for XSS vulnerabilities
- [ ] Check that error messages don't leak sensitive info

### Deployment
- [ ] HTTPS enabled (Vercel does this automatically)
- [ ] Security headers configured
- [ ] Service worker caching configured correctly
- [ ] Test on multiple devices (Android/iOS)

### Monitoring
- [ ] Firebase Console access restricted to admins only
- [ ] Vercel project access restricted
- [ ] Set up Firebase usage alerts
- [ ] Monitor Firebase Console for unusual activity

### Backups
- [ ] Enable Firebase automatic backups (paid plans)
- [ ] Export initial data using admin panel
- [ ] Document recovery procedures

### Legal/Compliance
- [ ] Add privacy policy (if collecting customer data)
- [ ] Add terms of service
- [ ] GDPR compliance if serving EU customers
- [ ] ADA/WCAG accessibility compliance

---

## 🚨 MINIMUM REQUIREMENTS FOR PRODUCTION

**You MUST complete these before going live:**

1. ✅ **Change default PINs** (lines 1140-1141 in index.html)
2. ✅ **Update Firebase Security Rules** (no open read/write)
3. ✅ **Test authentication** (verify only authorized users can access)
4. ✅ **Test on mobile devices** (Android + iOS)
5. ✅ **Enable HTTPS** (Vercel does this automatically)

**Recommended but optional:**
- Firebase Authentication with roles
- Firebase App Check
- Rate limiting
- Environment variables via serverless functions

---

## 📞 Need Help?

**Firebase Documentation:**
- Security Rules: https://firebase.google.com/docs/database/security
- Authentication: https://firebase.google.com/docs/auth
- App Check: https://firebase.google.com/docs/app-check

**Vercel Documentation:**
- Environment Variables: https://vercel.com/docs/environment-variables
- Serverless Functions: https://vercel.com/docs/functions

---

## ⚡ Quick Start (Minimum Security)

**If you need to go live quickly (15 minutes):**

1. **Change PINs** in index.html:
   ```javascript
   const validPins = {
       worker: '847293',  // Your PIN
       admin: '592814'    // Your PIN
   };
   ```

2. **Update Firebase Rules:**
   ```json
   {
     "rules": {
       "orders": {
         ".read": true,
         ".write": "auth != null"
       },
       "history": {
         ".read": "auth != null",
         ".write": "auth != null"
       },
       "settings": {
         ".read": "auth != null",
         ".write": "auth != null"
       }
     }
   }
   ```

3. **Deploy:**
   ```bash
   git add .
   git commit -m "Security: Changed default PINs and updated Firebase rules"
   git push
   ```

⚠️ **This is minimum security only!** Plan to implement full authentication soon.

---

**Last Updated:** 2025-10-27
**Security Level:** Production-ready with proper configuration
**Estimated Setup Time:** 1-2 hours for full security
