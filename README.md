# vicherek.cz

Statický web Jiřího Vicherka. Čisté HTML/CSS/JS, žádný build, žádné cookies, fonty self-hostované (GDPR-friendly).

## Struktura

```
index.html          úvod (hero, čím se zabývám, média, akce, kontakt)
o-mne/index.html    O mně
404.html            chybová stránka
assets/styles.css   veškerý styl (barvy v :root)
assets/main.js      filtr médií, automatický archiv akcí, horní lišta
assets/img/         portrét (webp + jpg), OG obrázek 1200×630
assets/fonts/       Inter + Space Grotesk (latin + latin-ext)
CNAME               vicherek.cz (pro GitHub Pages)
```

## Běžné úpravy

**Nová akce** – v `index.html` zkopíruj šablonu z komentáře nad `<ul id="ev-up">` a vlož ji dovnitř seznamu:

```html
<li data-date="2027-01-15"><a class="ev" href="https://…" target="_blank" rel="noopener"><div class="ev-date">15. 1.</div><div class="ev-main"><div class="ev-title">Název akce</div><div class="ev-meta">Role / místo · <span class="ev-when"></span></div></div><div class="arr" aria-hidden="true">→</div></a></li>
```

- Vícedenní akce: přidej `data-end="2027-01-16"`.
- Odpočet („za 5 dní“), horní lišta „Nejbližší akce“ i přesun do „Už proběhlo“ po datu se dělají automaticky.
- Když není žádná nadcházející akce, lišta zmizí a zobrazí se výzva k domluvení callu.

**Nový mediální výstup** – zkopíruj jedno `<li data-kind="…">` v `<ul id="mlist">` (nejnovější nahoru). `data-kind`: `tv` | `clanek` | `podcast` | `komentar`. Barvu štítku řídí třída `k-tv` / `k-clanek` / `k-podcast` / `k-komentar`. Počty ve filtrech se dopočítají samy.

**Booking odkaz** – `https://calendar.app.google/6N2f9uqimpt7DWt6A` (najdi a nahraď v `index.html` a `o-mne/index.html`).

## Lokální náhled

```
python3 -m http.server 8000
# → http://localhost:8000
```

## Deploy – GitHub Pages (stejně jako fenek.cz)

1. Nový repozitář (např. `vicherek/vicherek.cz`), nahraj obsah této složky do kořene větve `main`.
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.
3. Custom domain: `vicherek.cz` (soubor `CNAME` už je v repu) → po ověření zapnout **Enforce HTTPS**.
4. DNS u registrátora domény:

| Typ   | Název | Hodnota                 |
|-------|-------|-------------------------|
| A     | @     | 185.199.108.153         |
| A     | @     | 185.199.109.153         |
| A     | @     | 185.199.110.153         |
| A     | @     | 185.199.111.153         |
| AAAA  | @     | 2606:50c0:8000::153     |
| AAAA  | @     | 2606:50c0:8001::153     |
| AAAA  | @     | 2606:50c0:8002::153     |
| AAAA  | @     | 2606:50c0:8003::153     |
| CNAME | www   | vicherek.github.io.     |

Staré A/AAAA záznamy pro `@` a `www` smazat. Propagace DNS + vystavení certifikátu: obvykle do hodiny, max. 24 h.

Doporučeno: v GitHubu (Settings → Pages) doménu **ověřit** přes TXT záznam – chrání před převzetím domény.
