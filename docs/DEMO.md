# BillSmart — 5-minute demo

## Commands (Windows PowerShell)

From a **fresh** PowerShell window:

```powershell
cd C:\Users\User\Downloads\BillSmart\BillSmart
npm install
npm run dev
```

Open **http://localhost:3000**. Stop the server with `Ctrl+C`.

No backend is required. Mock mode is the default (`NEXT_PUBLIC_USE_MOCK` unset or `true`).

Demo account:

- Email: `demo@billsmart.pk`
- Password: `demo1234`

If you changed data, open **Settings → Reset demo** first.

## Script (~5 minutes)

1. **Login**  
   Welcome page → **Get started** → sign in with the demo account. You land on Overview. Confirm the yellow **Demo data** badge.

2. **Safe meter**  
   Overview meter switcher: **Main house**. You should see status **Safe**, used units under the 200-unit target, days left, a daily budget, a progress ring, and an actual-vs-forecast chart labelled as a 7-day moving average (not ML).

3. **Over-target / warning meter**  
   Switch to **Upper portion**. Status should be **Warning** or **Over target** (heading over 200). Month-end forecast is above the target.

4. **Add a reading**  
   Sidebar → **Daily readings**. Keep Upper portion selected. Enter today’s date (or yesterday) and a cumulative value **higher** than the last row. Save. Try a **lower** value or a **future** date and confirm the inline error.

5. **Planner**  
   **Daily plan**. Essentials are reserved first; flexible hours (AC) are scaled to the leftover daily budget. The calculation is spelled out above the table.

6. **Bill estimate**  
   **Bill estimate**. Toggle this meter vs combined household. Note the disclaimer: placeholder NEPRA/DISCO rates. Scroll to **Protected status history**.

7. **Alert**  
   **Alerts**. You should see a **predicted overrun** on Upper portion and a **reading date approaching** notice (cycle day is the 6th). Mark one read / unread.

Optional: **Load-shedding** (manual slots), **Settings** (theme, tariff, Load/Reset demo), then **Log out**.
