# 🚀 Quick Start Guide - PocketTrack

## Installation (First Time Only)

1. **Open Terminal/Command Prompt** in the project directory

2. **Install all dependencies:**
   ```bash
   npm install
   ```
   This will install:
   - AsyncStorage (for local data storage)
   - React Native Chart Kit (for graphs)
   - React Native SVG (for chart rendering)
   - All other required packages

3. **Start the app:**
   ```bash
   npm start
   ```

4. **Open on your device:**
   - Install "Expo Go" app from Play Store (Android) or App Store (iOS)
   - Scan the QR code shown in the terminal
   - The app will load on your phone!

## Daily Usage

### 1️⃣ Track an Expense
- Open app → **Expenses** tab
- Tap **+** button (bottom right)
- Enter: Amount, Description, Category
- Save ✅

### 2️⃣ Add Money to Piggy Bank
- **Piggy Bank** tab
- Tap **Add Entry**
- Select **Deposit**
- Enter amount you physically put in your piggy bank
- Save ✅

### 3️⃣ Withdraw from Piggy Bank
- **Piggy Bank** tab
- Tap **Add Entry**
- Select **Withdrawal**
- Enter amount you took out
- Save ✅

### 4️⃣ Create a Savings Goal
- **Piggy Bank** tab
- Tap **Add Goal**
- Name: "Emergency Fund"
- Daily Amount: ₱20
- Save ✅
- App will track if you meet monthly target (₱20 × 30 days = ₱600)

### 5️⃣ Complete Monthly Goal
At end of month:
- **Piggy Bank** tab
- Find your goal
- Tap **Complete**
- Choose:
  - "Yes, Reached Goal" → Resets for next month
  - "No, Short of Goal" → Shortfall carries over to next month

### 6️⃣ Group Savings with Friends
- **Groups** tab
- Tap **+** to create group (e.g., "Beach Trip")
- Tap **Add** on the group
- Enter friend's name and their contribution
- Repeat for each contribution
- View everyone's totals!

### 7️⃣ View Reports
- **Reports** tab
- Switch between **This Week** / **This Month**
- Change chart type: **Bar** / **Line** / **Pie**
- See your spending patterns!

### 8️⃣ Toggle Dark/Light Mode
- **Home** tab
- Tap moon/sun icon (top right)
- Theme switches instantly ✨

## Tips

✅ **Add expenses daily** - Don't forget what you spent!
✅ **Update piggy bank** - Match your physical piggy bank
✅ **Check reports weekly** - Stay aware of spending
✅ **Set realistic goals** - Start small (₱10-20/day)
✅ **Use groups** - Make saving fun with friends

## Common Scenarios

### "I forgot to track yesterday's expenses"
- No problem! When adding expense, change the date to yesterday

### "I need to edit an entry"
- Find the entry, tap **Edit**, make changes, save

### "I want to delete something"
- Tap **Delete** on any entry/goal/group

### "How do I see my total savings?"
- **Home** tab shows your total piggy bank balance

### "Charts show no data"
- Add some expenses or transactions first
- Make sure you're looking at the right period (Week/Month)

## Troubleshooting

**App won't start?**
```bash
npm install
npm start --clear
```

**Need to reinstall?**
```bash
rm -rf node_modules
npm install
```

**Data disappeared?**
- Data is stored locally on your device
- Clearing app data or reinstalling will erase it
- Always keep app installed to preserve data

## Next Steps

1. ✅ Install the app
2. ✅ Add your first expense
3. ✅ Set up a savings goal
4. ✅ Track for a week
5. ✅ Check your first report!

---

**Need help?** Check the full README.md for detailed information.

**Enjoy tracking your finances!** 💰✨
