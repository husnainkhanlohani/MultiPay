# Development Plan

## Phase 1: Foundation (Week 1)
- [ ] Set up Supabase Project & Run SQL Schema.
- [ ] Configure Whop Business Account (Sandbox Mode).
- [ ] Create "Generic Service" Product in Whop.
- [ ] Set up Lovable.dev project connected to Supabase.

## Phase 2: Core Features (Week 2)
- [ ] Build Auth (Login/Signup) with Supabase Auth.
- [ ] Implement Whop KYC Flow for new users.
- [ ] Build Dashboard: Show Balance & Transaction History.
- [ ] Build Dynamic PayLink Generator (Frontend).

## Phase 3: Payments & Logic (Week 3)
- [ ] Deploy `create-checkout` Edge Function.
- [ ] Deploy `whop-webhook` Edge Function (Balance Updates).
- [ ] Build Public Pay Page (`pay/[username]`).
- [ ] Implement Virtual Card Issuance logic.

## Phase 4: Testing & Launch (Week 4)
- [ ] Test End-to-End: Sign up -> Pay Link -> Webhook -> Balance Update -> Card Spend.
- [ ] Fix UI bugs via Lovable.
- [ ] Switch Whop from Sandbox to Live Mode.
- [ ] Onboard first 5 Beta Users.