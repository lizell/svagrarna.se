# Svågrarna.se

Webbplatsen är helt statisk och kan publiceras direkt på GitHub Pages. Tillbehörsbutiken använder Stripe Payment Links: webbplatsen visar produkterna, medan Stripe hanterar betalning, kunduppgifter och kvitto.

## Styling och grafisk profil

All stil för sajten finns i `styles/site.css`: färger och typografi enligt grafiska manualen, sidhuvud med meny, startsidans kapitel, undersidor, artiklar och horisont-sidfoten. HTML-filerna har inga egna `<style>`-block. Instrument Serif används sparsamt (öppningens devis, kapitel- och sidrubriker och påståendet under "Så jobbar vi"); allt annat är DM Sans. Varje kapitel och artikel har en skärgårdsaccent i `--accent` som länkar och detaljer följer, och sidhuvudet bär snobbranden i Rostorange. Produktkortets inkapslade komponentstil finns i `components/ProductCard.css`. `scripts/site.js` sköter mobilmenyn, artiklarnas innehållsförteckning och herofilmen.

Grafiska manualen och originalfilerna ligger i `docs/logopaket/`. Sajten använder kopior i `assets/brand/` (logotyp, horisont-sidfot, 4B-Å-märken och OG-bild) samt `favicon.svg`, `favicon-32.png`, `favicon.ico` och `apple-touch-icon.png` i roten. Länka aldrig direkt in i `docs/logopaket/`.

Varje sida slutar med en ljus Sand-sektion följd av `.horizon` och `.site-footer`, så att övre halvan av SVÅGRARNA vilar dikt an mot sidfotens rostorange streck.

## Foton

Originalfotona ligger i `docs/foton/` (namngivna med datum och motiv). Sajten använder beskurna webbversioner i `images/`. Saknas en bild visas i stället en bildplats i varumärkets stil (beskuret 4B-Å över ett horisontstreck) och bildtexten döljs.

Repot är publikt, så ta bort platsdata innan ett foto läggs in här. Mobilbilder bär ofta GPS-position i Exif. Webbversionerna exporteras som JPG i sRGB utan metadata, helst under 400 kB.

| Fil | Format | Storlek | Används |
|---|---|---|---|
| `images/hero-dykare.mp4` | 16:9 | 1280 × 720 | Startsidans öppning, film utan ljud (10,2 s, 1,3 MB) |
| `images/hero-dykare.jpg` | 16:9 | 1280 × 720 | Stillbild till filmen (första bildrutan) |
| `images/hero.jpg` | 4:5 | 1600 × 2000 | Används inte just nu (tidigare öppningsbild) |
| `images/cinderella-leverans.jpg` | 4:5 | 1200 × 1500 | Startsidan, Cinderella |
| `images/dyk.jpg` | 3:2 | 1800 × 1200 | Startsidan, Dykuppdrag |
| `images/brygga.jpg` | 16:9 | 2200 × 1237 | Startsidan, Bryggor & bojar (beskärs till 4:3 i mobil) |
| `images/svagrarna-overlevnadsdrakter.jpg` | 4:5 | 1200 × 1500 | Om oss |
| `images/cinderella-felsokning.jpg` | 4:3 | 1600 × 1200 | Startsidan, Cinderella, och artikeln om skötsel av Cinderella |
| `images/pram-dykutrustning.jpg` | 3:2 | 1600 × 1067 | Artikeln om bojar och bryggor |
| `images/dykutrustning-brygga.jpg` | 3:2 | 1600 × 1067 | Artikeln om bojar och bryggor |
| `images/og-dykinspektion.jpg` | 1200 × 630 | 1200 × 630 | Delningsbild för artikeln om bojar och bryggor |

Bildtexterna står direkt i HTML-filerna under respektive `<figure>`. Skriv plats och vad som gjordes, kort och rakt.

### Film

Mobilfilmer bär GPS-position, datum och telefonmodell i metadata. Herofilmen är kodad utan ljud och utan metadata, och originalet ligger inte i repot. Så gjordes den:

```sh
ffmpeg -i IMG_3086.MOV -t 10.2 -map 0:v:0 -an -sn -dn -map_metadata -1 -map_metadata:s:v -1 -map_chapters -1 \
  -vf "scale=1280:-2,format=yuv420p" -c:v libx264 -profile:v high -preset slow -crf 26 \
  -movflags +faststart -fflags +bitexact -flags:v +bitexact images/hero-dykare.mp4
```

Devisen ligger ovanpå filmen, i himlen uppe till höger, i alla bredder. I mobil räcker himlen inte hela vägen, så en tona i himlens färg bakom devisen håller kontrasten över 3:1 även där trädtopparna går in under den. Byts filmen måste den ytan mätas om (se kommentaren vid heron i `styles/site.css`). Filmen spelas en gång och stannar på sista bilden. Den startar inte för besökare som valt reducerad rörelse eller sparar data, och knappen i hörnet pausar och startar den.

## Lägg till en produkt

### 1. Skapa produkten i Stripe

1. Logga in i [Stripe Dashboard](https://dashboard.stripe.com/).
2. Gå till **Product catalog** och välj **Add product**.
3. Ange produktnamn, pris och eventuell information som ska visas i Stripes kassa.
4. Spara produkten.

Kontrollera om du arbetar i testläge eller skarpt läge. En Payment Link som skapats i testläge tar inte emot riktiga betalningar.

### 2. Skapa en Payment Link

1. Öppna produkten i Stripe och välj **Create payment link**.
2. Konfigurera länken för avhämtning och se till att ingen frakt erbjuds. Alla beställningar hämtas på Degerholmens brygga.
3. Aktivera länken och kopiera adressen som börjar med `https://buy.stripe.com/`.

Varje produkt köps separat. Webbplatsen har därför ingen varukorg eller egen kassalogik.

### 3. Lägg till produktinformationen

Lägg till ett objekt i [`data/products.json`](data/products.json):

```json
{
  "id": "heating-element",
  "title": "Värmeelement",
  "description": "Originalelement till Cinderella.",
  "price": 1295,
  "currency": "SEK",
  "image": "/images/products/heating-element.webp",
  "imageAlt": "Värmeelement till Cinderella",
  "badge": "Populär",
  "outOfStock": false
}
```

`id` måste vara unikt. `badge` och `outOfStock` är valfria. Priset anges som ett vanligt tal i den valda valutan, exempelvis `560` för 560 SEK.

### 4. Klistra in Payment Link

Lägg till samma produkt-id och länken i [`data/stripe-links.json`](data/stripe-links.json):

```json
{
  "bowl-liners-500": "https://buy.stripe.com/din-befintliga-lank",
  "heating-element": "https://buy.stripe.com/din-nya-lank"
}
```

Produktdata och betalningsleverantör hålls separerade. `data/payment-config.js` är adaptern mellan länkkonfigurationen och sidan. Om betalningsleverantören byts i framtiden behöver produktkatalogen, sidan och produktkortet inte göras om; byt implementationen i den adaptern.

## Produktbilder

Lägg bilder i `images/products/`. Rekommenderad storlek är **1200 × 900 pixlar** (4:3), helst som WebP för liten filstorlek. Sikta på högst cirka 200 kB per bild och använd en lugn, ljus bakgrund. Ange en kort och beskrivande `imageAlt` för tillgänglighet.

## Markera som slut i lager

Sätt `outOfStock` till `true` i `data/products.json`:

```json
"outOfStock": true
```

Produktkortet ligger kvar men köpknappen ersätts med **Slut i lager**. För ett längre stopp rekommenderas också att Payment Link inaktiveras i Stripe.

## Lokal förhandsvisning

JSON-filer kan inte läsas korrekt om HTML-filen öppnas direkt med `file://`. Starta i stället en enkel lokal webbserver från projektroten, till exempel:

```sh
python3 -m http.server 8000
```

Öppna sedan `http://localhost:8000/pages/reservdelar.html`.
