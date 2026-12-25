# Medicatiebeoordeling

Webapp om een medicatiebeoordeling te doen volgens de vijf stappen van de STRIP, met signalen op basis van STOP-NL V2 (2026).

**Prototype.** De regels zijn nog niet door een apotheker gecontroleerd. Gebruik alleen zelfbedachte patiënten.

## Openen

Dubbelklik op `index.html`. Er is geen installatie nodig.

## Bestanden

| Bestand | Inhoud |
| --- | --- |
| `index.html` | De pagina |
| `css/stijl.css` | Kleuren en opmaak |
| `js/regels.js` | Geneesmiddelen, ACB-scores, bronnen en signaalregels |
| `js/inlezen.js` | Tekst uit Word en afbeeldingen halen en daar gegevens in zoeken |
| `js/app.js` | Schermen, opslag en Word-bestand |

## Een middel toevoegen

Zoek in `js/regels.js` de regel met de juiste groep en zet de stofnaam erbij. Een ACB-score komt achter een dubbele punt, zoals `metoprolol:1`. Schrijf een combinatiepreparaat met een schuine streep, zoals `paracetamol/codeine:1`. Zo herkent de app dubbele werkzame stoffen.

## Gegevens

Invoer blijft in de browser van de gebruiker (localStorage). Er is geen server en geen tracking.

Gekozen bestanden worden in de browser gelezen en niet verstuurd of bewaard. De overgenomen gegevens, ook de anamnesetekst, staan wel in localStorage. Schermafbeeldingen lezen werkt alleen in de online versie, niet na dubbelklikken op `index.html`. De tekstherkenning is [Tesseract.js](https://github.com/naptha/tesseract.js) 5.1.1 (Apache-2.0) en staat in `vendor/tesseract`.

## Bronnen

- [STRIP](https://richtlijnendatabase.nl/gerelateerde_documenten/bijlage/35298/1/7/Voorbeeld%20gestructureerde%20medicatiebeoordeling.html)
- [STOP-NL V2 (2026)](https://richtlijnendatabase.nl/gerelateerde_documenten/file/35299/1/260018%20-%20STOP-NL%20V2%20instrumentPDF_v6.pdf): 7 van de 56 criteria, in eigen woorden
- [ACB-schaal 2012](https://www.hii.iu.edu/resources/anticholinergic-cognitive-burden-scale.pdf)
- [NHG-richtlijnen](https://richtlijnen.nhg.org/)

## Voor een brede publicatie

- [ ] Regels, geneesmiddelengroepen en ACB-scores laten controleren door een apotheker
- [ ] Toestemming voor STOP-NL vragen bij het Kennisinstituut
- [ ] Voorwaarden van het NHG en de ACB-schaal nagaan
- [ ] Laten toetsen of de app een medisch hulpmiddel is
