# Quick Start Guide - Restaurant Pager System

## 🚀 5-Minute Setup

### Step 1: Firebase Setup (2 minutes)
1. Go to https://console.firebase.google.com
2. Create new project
3. Enable Realtime Database (test mode)
4. Copy config from Project Settings

### Step 2: Update Code (1 minute)
1. Open `index.html`
2. Find line 572: `const firebaseConfig = {`
3. Paste your Firebase config
4. Save file

### Step 3: Deploy (2 minutes)
```bash
# Easiest: Use Python
python3 -m http.server 8000

# Or upload to Netlify
# Drag & drop folder to https://app.netlify.com/drop
```

### Step 4: Test
- Customer: http://localhost:8000
- Worker: http://localhost:8000/worker (PIN: 1234)
- Admin: http://localhost:8000/admin (PIN: 9999)

---

## 📱 For Staff - Daily Use

### Opening Tasks (5 minutes)
1. Go to `your-site.com/worker`
2. Enter PIN: **1234**
3. Check system is working
4. Refresh to see if orders load

### Taking Orders
1. Click "➕ Create Order"
2. Tell customer the number shown
3. Repeat for each customer

### Managing Orders
**Tap order card to update status:**
- 🆕 **Blue (New)** → Tap to start preparing
- 🟡 **Yellow (Preparing)** → Tap when ready
- ✅ **Green (Ready)** → Tap when picked up

### Closing Tasks (2 minutes)
1. Make sure all orders are completed
2. Click logout button (top-left)

---

## 👨‍💼 For Managers - Weekly Check

### View Analytics
1. Go to `your-site.com/admin`
2. Enter PIN: **9999**
3. Check dashboard:
   - How many orders today?
   - Average wait time?
   - Any bottlenecks?

### Export Data (Monthly)
1. Admin panel → "📥 Export Data"
2. Save JSON file
3. Archive for records

### System Maintenance
- Check Firebase usage (should stay under 10GB/month)
- Review wait times (target: under 15 minutes)
- Update PINs monthly (edit index.html line 687)

---

## 👥 For Customers - Instructions

### Tracking Your Order

1. **Scan QR Code** or visit URL
2. **Enter order number** (on your receipt)
3. **Tap "Track My Order"**
4. **Wait for notification**

### What Each Status Means:
- 📋 **Order Received** (25%) - In the system
- 👨‍🍳 **Preparing** (50%) - Being made
- ✅ **Ready** (100%) - Come get it!

### Phone Notifications:

**Android:**
- ✅ Vibrate: 10s ON → 30s OFF → repeat
- ✅ Audio beep every 40 seconds
- ✅ Green banner at top
- ✅ Popup notification

**iOS (iPhone/iPad):**
- ❌ No vibration (Apple doesn't support it)
- ✅ Audio beep every 40 seconds
- ✅ Green banner: "YOUR ORDER IS READY!"
- ✅ Popup notification with animation

**All phones:**
- ✅ Continues until worker marks "Picked Up"
- ✅ Progress bar shows 100%

---

## 🔧 Common Issues & Fixes

### "Can't login to worker dashboard"
**Fix:** Check you're using PIN **1234** (not 1235 or 12345)

### "Order not updating"
**Fix:** Tap the refresh button 🔄

### "Customer says no vibration" (iOS)
**Answer:** "That's normal - iOS doesn't support vibration. But you'll get:
- 🔊 Audio beep notification
- 📢 Green banner at top saying 'YOUR ORDER IS READY!'
- 📱 Popup notification on screen"

### "System is slow"
**Fix:** Login as admin → Click "Reset Orders" (archives old orders)

### "Forgot admin PIN"
**Fix:** Check line 688 in index.html file (default: 9999)

---

## 📊 Success Metrics

### Good Performance:
- ✅ Average wait time: Under 15 minutes
- ✅ Orders per hour: 15-20 (typical)
- ✅ Customer pickup delay: Under 5 minutes

### Need Improvement:
- ⚠️ Wait time over 20 minutes
- ⚠️ Many orders stuck in "preparing"
- ⚠️ Customers not picking up orders

**Solution:** Check admin dashboard weekly to identify patterns!

---

## 🎯 Pro Tips

### For Maximum Efficiency:
1. **Display order numbers prominently** - Use a screen/board
2. **Train during slow hours** - Practice makes perfect
3. **Keep tablet charged** - Backup battery recommended
4. **Print QR codes** - Put them at register, tables, entrance
5. **Announce ready orders** - "Order 42 is ready!"

### Staff Training (30 minutes):
1. Show customer flow (5 min)
2. Practice creating orders (10 min)
3. Practice updating status (10 min)
4. Handle edge cases (5 min)

---

## 📞 Emergency Contacts

### System Down?
1. Check internet connection
2. Check Firebase console (firebase.google.com)
3. Revert to backup system
4. Check browser console for errors (F12)

### Data Issues?
1. Export data from admin panel
2. Contact developer with error message
3. Check Firebase logs

---

## 🎉 Launch Checklist

Before going live:
- [ ] Test with 5 dummy orders
- [ ] Print QR codes
- [ ] Train all staff
- [ ] Create backup plan
- [ ] Set up order display board
- [ ] Change default PINs
- [ ] Announce to customers
- [ ] Monitor first day closely

---

## 📈 Weekly Review Template

**Date:** __________

**Metrics:**
- Total orders this week: ___
- Average wait time: ___ minutes
- Peak hour: ___
- Issues encountered: ___

**Actions needed:**
- [ ] Update PINs
- [ ] Export data backup
- [ ] Staff retraining
- [ ] System optimization

---

**Need help? Check the full README.md or Firebase console logs.**

**System working well? Great! You're saving money on physical pagers! 💰**
