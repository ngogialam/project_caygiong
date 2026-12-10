# Project memory

## Product intent & audience

- E-commerce site originally "Vua Vòng Gỗ" (wooden bracelets, modeled on vuavonggo.com); pivoted at user request to a plant nursery store renamed **"Cây Giống Gỗ Quý"**.
- Sells tree/sapling seedlings. Categories (4): Hoàng đàn tuyết Lạng Sơn (`hoang-dan-tuyet`), Trầm hương ghép (`tram-huong-ghep`), Cây công trình (`cay-cong-trinh`), Cây dược liệu (`cay-duoc-lieu`).
- Top nav links directly to each category. Pages: Home, category listings, product detail, cart.
- Orders can be submitted through the cart form or by calling the hotline; no online payment.
- Audience: Vietnamese plant buyers; site fully in Vietnamese.

## Brand personality & voice

- Trustworthy, natural, premium; serif headings retained. Emphasis on guarantees: intact soil-root balls (bầu đất nguyên vẹn), free replacement for plants dead within 7 days from shipping, growing/technical support.
- Hotline prominently featured for orders and support.

## Visual design & UX direction

- Palette: natural greens (changed from warm wood/brown); serif heading style kept.
- Product detail: image gallery, size selector = plant height options (2 choices), add-to-cart + hotline CTA, description, related products.
- Product cards: price, struck-through original price, discount badge.
- Cart with quantity adjust/remove, persisted across reloads. Scroll-to-top on route change.
- **Hotline is 039 560 6644**, used everywhere (top bar, contact, product pages, cart, footer) as `tel:` links.
- **Floating call button** fixed bottom-right, showing the hotline number with a subtle blinking animation; opens dialer/contacts on mobile (`tel:`). Optional: hide on desktop per user decision.
- Icons from lucide-react (note: "Water" icon doesn't exist — use alternatives).

## Decisions, constraints & rationale

- Stack: Vite + React (JSX, Tailwind, lucide-react); `@/` path alias (see `.bolt/prompt`).
- Product data in Supabase so catalog/prices change without UI edits.
- 12 sample plant products seeded with placeholder prices/descriptions and two height-size options each.
- Images are real photos from free stock libraries; to be replaced with actual nursery photos when provided.
- Hotline ordering remains available through `tel:` links; cart checkout also creates orders in Supabase.

## Open questions & assumptions

- Brand name "Cây Giống Gỗ Quý" and address still pending client confirmation (hotline now confirmed: 039 560 6644).
- Real nursery photos, actual prices/descriptions still needed.
- Online payment not requested; hotline ordering assumed.
- Floating call button currently visible on all screen sizes — may hide on desktop if user prefers.
- Possible future category expansion or more specific plant varieties per user request.