# Resident Live Chat

Mini aplicație fullstack care simulează un chat live între locatari ai unui bloc. Mesajele sunt transmise în timp real prin WebSockets; **nu există bază de date** – mesajele sunt doar în memorie și dispar la restartul serverului.

## Cerințe

- **Node.js** (recomandat v18+)
- **npm** (vine cu Node.js)

## Structura proiectului

```
├── backend/          # Server Node.js + Express + Socket.io
├── frontend/         # Aplicație Angular
└── README.md
```

## Instalare și rulare

### 1. Backend (Node.js + Express + Socket.io)

```bash
cd backend
npm install
npm start
```

Serverul pornește pe **http://localhost:3000**. Mesajele sunt difuzate în timp real prin Socket.io.

### 2. Frontend (Angular)

Într-un **alt terminal**:

```bash
cd frontend
npm install
npm start
```

Aplicația Angular rulează pe **http://localhost:4200**. Deschide acest URL în browser; poți deschide mai multe tab-uri (sau dispozitive pe aceeași rețea) cu username-uri diferite pentru a testa chat-ul live.

## Utilizare

1. Deschide http://localhost:4200
2. Introdu un **username** (ex: Andrei, Maria) și apasă **Intră în chat**
3. Scrie mesaje în câmpul de text și apasă **Trimite** sau Enter
4. Toți utilizatorii conectați văd mesajele în timp real

## Funcționalități

- **Chat live** – mesajele apar instant pentru toți utilizatorii conectați
- **Username** – fiecare utilizator se identifică cu un nume
- **Timestamp** pe mesaje (bonus)
- **Evidențiere mesaje proprii** – mesajele tale sunt aliniate la dreapta, cu alt culoare (bonus)
- **Notificare „user joined”** – când cineva intră sau iese din chat (bonus)
- **UI responsive** – utilizabil pe mobil și desktop

## Tehnologii

- **Frontend:** Angular 18, Socket.io-client, SCSS
- **Backend:** Node.js, Express, Socket.io
- **Comunicare:** WebSockets (Socket.io), fără persistență (fără DB)

## Product & business – întrebări și răspunsuri

### 1. Product thinking – Cum ați îmbunătăți această funcționalitate de chat ca să fie utilă într-o aplicație reală pentru locatari?

- **Context pe bloc / scară**: Chat-ul să fie legat de un bloc, scară sau asociație, nu un singur canal global. Locatarii văd doar conversația relevante pentru spațiul lor (ex: „Scara A”, „Bloc 5”).
- **Istoric și persistență**: Salvare mesaje în DB (ex: PostgreSQL/MongoDB) pentru a putea citi conversațiile ulterior și pentru conformitate (dovezi în caz de litigii).
- **Identitate și moderare**: Autentificare reală (cont locatar/administrator), nume afișat din profil, posibilitate de raportare și reguli de utilizare acceptate.
- **Canale și subiecte**: Opțional – canale sau etichete (ex: „Întreținere”, „Anunțuri”, „Vecini”) ca să nu se amestece totul într-un singur flux.
- **Notificări**: Push/email când primești mesaje noi sau mențiuni, ca să nu fie nevoie să stai mereu în aplicație.
- **Accesibilitate și limitări**: Mesaje doar pentru locatari verificați, opțional limită de caractere și anti-spam (rate limiting, blocare temporară).

---

### 2. Scalare – Ce probleme apar dacă avem mii de utilizatori conectați simultan?

- **Un singur server Node**: Un proces are limită de conexiuni și CPU; la mii de conexiuni WebSocket un singur nod devine blocaj și single point of failure.
- **Broadcast la toți**: `io.emit()` trimite la fiecare client conectat; la 10k+ utilizatori, fiecare mesaj = 10k+ trimiteri. Latența și consumul de CPU/memorie cresc puternic.
- **Memorie**: Fiecare conexiune ține state; mii de utilizatori = consum mare de RAM pe un singur server.
- **Soluții de scalare**: (1) **Sticky sessions** + mai multe instanțe Node în spatele unui load balancer; (2) **Adapter distribuit** pentru Socket.io (ex: Redis adapter) ca mesajele să fie propagate între instanțe; (3) **Canale / rooms** – nu broadcast global, ci doar în room-ul blocului/scării, reducând numărul de destinatari per mesaj; (4) **Rate limiting** și **throttling** pe mesaje pentru a evita flood-ul; (5) **Horizontal scaling** cu monitorizare (metrici de conexiuni, latență, erori).

---

### 3. Business value – De ce ar fi această funcționalitate importantă pentru produs și cum ați măsura succesul ei?

- **De ce e importantă**: Crește engagement-ul locatarilor în aplicație, oferă un canal rapid pentru între-ajutor și anunțuri între vecini, reduce apeluri/emailuri către administrație pentru întrebări simple și poate crește satisfacția față de produs („blocul nostru are și chat”). Pentru furnizorul de facility management, chat-ul poate fi un differentiator față de concurență și poate lega utilizatorii de platformă.
- **Cum măsurăm succesul**:
  - **Adopție**: % utilizatori activi care deschid chat-ul sau trimit cel puțin un mesaj (săptămânal/lunar).
  - **Retenție**: Câți revin în chat în zilele următoare; DAU/WAU pentru funcționalitatea de chat.
  - **Engagement**: Număr mediu de mesaje per utilizator, număr de conversații active (thread-uri cu răspunsuri).
  - **Calitate**: Raportări (abuz, spam), timp mediu de răspuns, NPS sau feedback legat de utilitatea chat-ului.
  - **Impact business**: Corelație între utilizarea chat-ului și reînnoire contracte sau upsell (ex: pachete premium care includ moderare avansată).

---

### 4. Ownership mindset – Dacă ați avea doar 2 săptămâni să livrați un MVP, ce ați păstra obligatoriu și ce ați tăia?

**Păstrat obligatoriu (MVP în 2 săptămâni):**

- **Un singur canal de chat** per bloc/scară (fără canale multiple sau etichete).
- **Conectare utilizatori** (identificare simplă: username sau email) și **trimitere mesaje în timp real** (WebSockets).
- **Afișare mesaje** (inclusiv timestamp) și **evidențiere mesaj propriu vs alții** – minim necesar pentru UX de bază.
- **Persistență minimală**: salvarea mesajelor în DB și afișarea ultimelor N mesaje la intrare (ex: ultimele 50), fără căutare sau arhivă.
- **Autentificare simplă**: login cu email/parolă sau magic link, fără 2FA sau integrare SSO în MVP.
- **Deploy funcțional**: backend + frontend pe un mediu (ex: Render + Vercel), cu instrucțiuni de rulare.

**Tăiat / amânat după MVP:**

- Canale multiple, etichete, thread-uri (reply la mesaj).
- Notificări push / email pentru mesaje noi.
- Moderare avansată, raportare, blocare utilizatori (doar reguli de utilizare în text).
- Căutare în istoric, export conversații, atașamente (imagini/fișiere).
- Design foarte elaborat; păstrăm un UI curat dar fără animații complexe sau teme multiple.
- Integrări (ex: ticketing, facturi) – doar chat standalone în MVP.

**Prioritate**: „Un chat care merge, se salvează și se poate folosi pe mobil” în 2 săptămâni; restul vine în iterații după feedback.

---

## Note

- Asigură-te că backend-ul rulează înainte de a folosi frontend-ul.
- Pentru deploy: backend-ul poate rula pe Render/Railway etc.; frontend-ul pe Vercel/Netlify. Va trebui setată variabila de mediu pentru URL-ul API-ului Socket.io în frontend (în `ChatService`).
