# Model Cost Calculator — Agentic Product Engineering Kit (Ediția 2027) · M1

Tarife verificate la: 2026-12-21. Verifică paginile oficiale înainte de orice decizie:
- Anthropic: https://claude.com/pricing
- OpenAI: https://developers.openai.com/api/docs/pricing
- Google Gemini API: https://ai.google.dev/gemini-api/docs/pricing

## 1. Formula
cost_apel  = tokeni_in × pret_in / 1_000_000 + tokeni_out × pret_out / 1_000_000
cost_task  = Σ cost_apel (toate apelurile/iterațiile task-ului)
cost_lunar = cost_task × rulari_pe_luna
Note:
- Tokenii de raționament se facturează ca output.
- La agenți, inputul crește la fiecare pas (istoricul e retrimis).
- Batch: reducere de 50% (Anthropic, OpenAI) pentru task-uri care pot aștepta.
- Atenție la praguri: Haiku 5.5 > 100K tokeni input; OpenAI „Long” > 272K tokeni input.

## 2. Tarife de referință (USD / 1M tokeni, standard, 2026-12-21)
| Nivel | Model | Input | Output |
|---|---|---|---|
| 1 | Anthropic Haiku 5.5 (≤100K) | 0.10 | 0.50 |
| 1 | OpenAI gpt-6-luna (Short) | 0.10 | 0.50 |
| 2 | OpenAI gpt-6.1-terra (Short) | 1.00 | 5.00 |
| 2 | Anthropic Sonnet 5.5 | 2.00 | 10.00 |
| 2 | OpenAI gpt-6.2-sol (Short) | 2.00 | 10.00 |
| 3 | Anthropic Opus 5.5 | 4.00 | 20.00 |
| 3 | Anthropic Fable 5.2 | 8.00 | 40.00 |
| 3 | OpenAI gpt-6.3-astra (Short) | 8.00 | 40.00 |

## 3. Tabel de decizie (task → nivel → de ce)
| Task | Nivel | De ce |
|---|---|---|
| Reformatare / redenumire după regulă | 1 | Format fix, verificabil automat |
| Extragere câmpuri din log/email | 1 | Structură predictibilă, volum mare |
| Rezumat thread pentru daily | 1–2 | Escaladezi doar dacă sunt decizii tehnice subtile |
| Cazuri de test din user story | 2 | Domeniu + cazuri limită |
| Test Playwright dintr-un flux descris | 2 | Cod cu tipare cunoscute, verificabil prin rulare |
| Code review PR mediu | 2 | Escaladezi la 3 pentru zone critice |
| Root cause bug intermitent | 3 | Raționament pe mai mulți pași |
| Arhitectură / migrare | 3 | Costul greșelii >> costul tokenilor |
| Agent autonom pe task lung | 3 + buget | Setezi limita de cost înainte |

Reguli: începe de jos · escaladează cu motiv scris · costul greșelii bate costul tokenilor.

## 4. Exemplu completat: cazuri de test din user story
Input: ~6.000 tokeni (story 800 + AC 1.200 + reguli 2.000 + exemplu 2.000)
Output: ~2.500 tokeni

| Model | Cost / apel | 200 rulări / lună |
|---|---|---|
| Haiku 5.5 / gpt-6-luna | $0.00185 | $0.37 |
| gpt-6.1-terra | $0.0185 | $3.70 |
| Sonnet 5.5 / gpt-6.2-sol | $0.037 | $7.40 |
| Sonnet 5.5 în Batch (-50%) | $0.0185 | $3.70 |
| Opus 5.5 | $0.074 | $14.80 |
| Fable 5.2 / gpt-6.3-astra | $0.148 | $29.60 |

Cu raționament (+3.000 tokeni output) pe Sonnet 5.5: 6.000×2/1M + 5.500×10/1M = $0.067
Echivalent abonament: $20 / $0.037 ≈ 540 rulări (orientativ; abonamentele nu au număr fix de mesaje).

## 5. Sesiune lungă vs. sesiuni scurte (Sonnet 5.5)
Context de bază 8.000 tokeni; per pas: 400 tokeni scriși de tine, 800 output.
- 1 sesiune × 12 pași: input 180.000, output 9.600 → $0.456
- 2 sesiuni × 6 pași (rezumat 1.000 tokeni): input 142.800, output 9.600 → $0.3816
Economie la input: ~21%.

## 6. Model local (completezi cu cifrele tale)
memorie_ponderi_GB ≈ miliarde_parametri × biti_cuantizare / 8   (+ memorie pentru context)
cost_lunar_local ≈ pret_hardware / luni_folosire + kW × ore_luna × tarif_lei_kWh + ore_intretinere × cost_ora

## 7. Calculul tău
| Task | Model | Tokeni in | Tokeni out | Iterații | Rulări/lună | Cost/task | Cost/lună |
|---|---|---|---|---|---|---|---|
| | | | | | | | |
