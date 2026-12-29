# JazdaPRO — bezpłatny pilotaż (2.0.0-dev.15)

Wersja robocza po audycie. Bez płatności i subskrypcji. 320 autorskich pytań Free, egzamin, znaki, SRS, statystyki. Konto Google jest opcjonalne. Materiał wymaga recenzji instruktorskiej; nie jest oficjalną bazą WORD.

## Uruchomienie lokalne i utrzymanie

Aplikacja nie wymaga procesu budowania. Uruchom serwer HTTP w głównym katalogu, np. `python -m http.server 8080`, a następnie otwórz `http://localhost:8080`. Bezpośrednie otwarcie pliku `index.html` przez file:// nie obsługuje pobierania JSON. Po udanym przygotowaniu pamięci offline PWA podstawowa nauka i egzaminy działają bez sieci.

- `index.html` — szkielet interfejsu
- `styles.css` — wygląd
- `app.js` — logika, zapis, synchronizacja, Premium
- `questions.json` — autorska baza Free; zachowuj ID i indeks poprawnej odpowiedzi
- `sw.js` — pamięć offline; przy wydaniu zmieniaj VERSION i parametr wersji zasobów w HTML, JS i SW
- `firebase-client.mjs` — komunikacja z Firebase
- `firestore.rules` — proponowana wersja reguł, **nie wdrożona**

```sh
npm test               # testy bez przeglądarki, bez połączenia z Firebase
npm install
npm run format
npx playwright install chromium
npm run test:browser   # lokalna atrapiona konfiguracja Firebase, test PWA/DOM
```

Historia przechowuje maksymalnie 50 ostatnich zakończonych prób. Jeśli potrzebujesz zachować starsze wyniki, wyeksportuj postępy z poprzedniej wersji przed aktualizacją. Pusta odpowiedź daje 0 pkt w egzaminie, ale nie jest rejestrowana jako próba nauki, błąd SRS, aktywność ani wykonanie planu. Dawniej zapisanych liczników nie korygujemy automatycznie, ponieważ nie ma pewnej informacji o wszystkich przyczynach dawnych błędów.

Uszkodzony lokalny zapis jest zachowany oddzielnie dla gościa i każdego konta. Jeśli kopia nie może zostać bezpiecznie zapisana, aplikacja nie nadpisuje oryginalnego klucza ani nie wysyła zmian tego konta do chmury. Kopie można pobrać z komunikatu. Nie należy ich publicznie udostępniać. Kopie pozostają na urządzeniu do wyczyszczenia danych przeglądarki.

## Premium i bezpieczeństwo

Potwierdzony serwerowo okres próbny daje dostęp do chronionego odczytu skrzyżowań, jeśli rzeczywiście wdrożono właściwe reguły i dokument `jazdaproPremium/scenes-v1`. Plan nauki i analiza są wykonywane w przeglądarce — ograniczenie interfejsu nie jest skuteczną ochroną płatnych funkcji. Treści już pobranych nie można zagwarantowanie odebrać. Przed płatnościami potrzebne są autoryzacja po stronie serwera, weryfikowane webhooki Stripe i testy odcięcia dostępu, izolacji kont, okresu próbnego i anulowania. Nie należy umieszczać sekretów Stripe w repozytorium lub JS.

Reguły w tym repozytorium są propozycją na podstawie `Prawo-jazdy-pro-27/feature/jazdapro-2.0-etap1`; zawężają odczyt kolekcji Premium do dwóch dokumentów używanych przez klienta. Nie potwierdzono zgodności z aktualnym wdrożeniem konsoli Firebase. Przed wdrożeniem porównać aktywne reguły i przetestować je w emulatorze. W pilotażu wciąż nie uruchamiamy zakupów.

## Stan testów

Testy logiki (symulowany DOM) i Service Workera (symulowany cache): PASS. Testy Playwright w rzeczywistej przeglądarce przygotowane, ale nie wykonane z powodu braku działającego Chromium w środowisku roboczym. Przed połączeniem z main uruchomić testy przeglądarkowe, sprawdzić aktualizację z dev.14, logowanie i synchronizację w środowisku testowym oraz ręcznie zweryfikować przeredagowane odpowiedzi.
