# BillSmart — Requirements

BillSmart is a **household electricity consumption planner for Pakistan**. It
helps a household track what their meter(s) are consuming during a billing
cycle and plan usage so the bill does not come as a surprise.

This document describes the **intended product**. Where something is not built
yet, it says so explicitly. Nothing here should be read as a claim that a
feature already works.

## Who it is for

Households in Pakistan that are billed on metered electricity consumption and
want to stay within a self-set target before the next reading.

## Core concepts

### Meters

- A household can have **multiple meters** (e.g. separate portions of a house).
- Each meter has **its own billing cycle**, a **baseline** (typical units per
  cycle), a **target** (the goal to stay under), and its **own history**.

### Readings and consumption

- Readings are **cumulative** — the number shown on the meter dial.
- **Daily consumption** is derived from the difference between consecutive
  readings; the user never has to subtract manually.

### Appliances

- Each appliance has an **editable wattage estimate** and **typical daily usage
  hours**, plus a quantity and an essential/flexible category.
- Wattage is a **user estimate**. BillSmart does **not** auto-detect appliance
  wattage.

### Planning

- From readings, baseline and target, BillSmart shows the **remaining-unit
  allowance** for the cycle and a suggested daily pace.
- Appliances are split into **essential** and **flexible** so the user can plan
  which discretionary usage to shift or reduce.

### Reminders

- **Reading-day reminders** are kept **separate from payment due dates** — two
  different dates, tracked independently.

## Planned for later milestones

- **Official tariff calculations** — bill estimates using real tariff slabs and
  government charges. Until built, BillSmart does **not** invent electricity
  rates and does **not** produce official bill figures.
- **Personalized forecasting** — projecting future usage from history.
- **Accounts / authentication**, data persistence (Supabase), the mobile app
  (Expo), and push notifications.

## Explicit non-claims

The following are **not implemented** and must not be presented as working:

- Authentication or user accounts.
- AI training or AI-based forecasting.
- Live or official electricity tariffs, or protected-consumer eligibility.
- Push notifications.
- Automatic wattage detection.
- Automatic meter switching recommendations (BillSmart does **not** recommend
  switching meters automatically).

## Current milestone scope

Project foundation plus a runnable, responsive **web shell**: branding,
navigation, an Overview dashboard built from clearly-labeled **demo data**, and
clearly-labeled empty states for the remaining routes. No backend, no accounts,
no external services are required to run it.
