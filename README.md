# Pimp Your Grill

## Structura generala a proiectului

Aplicatia este impartita in doua zone principale: frontend (React) si backend (Node.js cu Express). Backend-ul comunica cu o baza de date MongoDB si expune endpoint-uri REST pe care frontend-ul le consuma. Frontend-ul gestioneaza interfata grafica, navigarea si persistenta token-ului de autentificare prin localStorage sau sessionStorage.


## Arhitectura backend

Backend-ul este construit pe Express si foloseste urmatoarele module:
- express pentru serverul HTTP
- mongoose pentru conectarea la MongoDB
- bcryptjs pentru hash-ul parolelor
- jsonwebtoken pentru generarea token-ului JWT
- multer pentru upload de imagini
- nodemailer pentru trimiterea de emailuri de resetare parola
- crypto pentru generarea token-elor de resetare

### Fisiere principale

- server.js - Serverul principal. Aici sunt definite rutele, middleware-ul de autentificare, logica de upload, logica de resetare parola si operatiile CRUD pe gratare.
- User.js - Modelul Mongoose pentru un utilizator. Include campurile: fullName, phone, email, password, resetPasswordToken si resetPasswordExpires.
- Grill.js - Modelul Mongoose pentru un gratar. Include: owner, title, description, image, mici, miciGivers si data crearii.

## Fluxul de autentificare

1. La login, backend-ul valideaza credentialele si genereaza un token JWT care contine userId si email.
2. Token-ul este transmis frontend-ului, care il salveaza fie in localStorage (cand utilizatorul bifeaza Remember me), fie in sessionStorage.
3. Pentru toate rutele protejate, frontend-ul trimite token-ul in header-ul Authorization.
4. Middleware-ul verifyToken extrage token-ul, il valideaza si ataseaza userId la obiectul request, permitand backend-ului sa stie cine a facut cererea.

## Fluxul de resetare parola

1. Utilizatorul introduce emailul in pagina Forgot Password.
2. Backend-ul genereaza un token unic folosind crypto.randomBytes si il salveaza in campurile resetPasswordToken si resetPasswordExpires.
3. Este construit un link de resetare care contine token-ul si este trimis catre emailul utilizatorului prin Nodemailer.
4. Frontend-ul acceseaza link-ul din email si trimite token-ul si noua parola catre ruta /api/reset-password.
5. Backend-ul verifica existenta token-ului si faptul ca nu a expirat, apoi actualizeaza parola utilizatorului.


## Fluxul de postare gratare

1. Utilizatorul logat acceseaza pagina PostGrill si incarca o imagine.
2. Frontend-ul trimite formularul sub forma FormData, folosind upload.single('image') din Multer pentru procesare.
3. Backend-ul salveaza imaginea in folderul uploads si genereaza un URL public pentru ea.
4. Backend-ul creeaza un document Grill in MongoDB care contine id-ul owner-ului, titlul, descrierea si imaginea.


## Fluxul de like-uri (mici)

1. Orice utilizator logat poate da mici altui gratar, cu exceptia propriilor gratare.
2. Backend-ul mentine un camp mici numeric si un array miciGivers care contine id-urile utilizatorilor care au dat mici.
3. La fiecare cerere, backend-ul verifica daca utilizatorul a mai dat mici:
   - Daca nu a dat, adauga un mic.
   - Daca a dat deja, retrage mic-ul.
4. Frontend-ul actualizeaza instant badge-ul de mici si culoarea acestuia.


## Sistemul de ownership

In rutele backend de editare si stergere, backend-ul compara req.userId cu grill.owner. Daca valorile nu coincid, backend-ul refuza operatia. Astfel, niciun utilizator nu poate modifica sau sterge un gratar care nu ii apartine.

## Arhitectura frontend

Frontend-ul foloseste React si React Router pentru navigare.

### Componente principale

- Navbar - Gestioneaza meniul, afiseaza link-urile diferite pentru utilizatori logati si nelogati si reactualizeaza starea in functie de ruta.
- Hero - Reprezinta sectiunea grafica de pe homepage.
- CtaBanner - Afiseaza un mesaj promotional.
- BestGrills - Afiseaza doua sectiuni: ultimele gratare si cele mai apreciate. Include un search bar pentru filtrare.
- Profile - Afiseaza informatii despre utilizatorul logat si lista gratarelor postate de el. Ofera modal pentru vizualizare detaliata, editare si stergere.
- PostGrill - Permite postarea unui nou gratar.
- Login - Gestioneaza autentificarea, inclusiv Remember me.
- Register - Gestioneaza crearea contului.
- ForgotPassword si ResetPassword - Gestioneaza restabilirea parolei.


## Logica fluxului frontend

1. La pornire, App.jsx verifica existenta unui token in localStorage sau sessionStorage si seteaza starea user-ului.
2. Componentele protejate verifica token-ul si redirecteaza spre login daca acesta lipseste.
3. Componentele comunica cu backend-ul prin fetch si includ token-ul de autentificare unde este necesar.
4. Dupa fiecare operatiune CRUD (editare, stergere, like), starea frontend-ului este actualizata pentru a reflecta imediat modificarile.


## Modul de rulare al proiectului

### Configurare Backend

Backend-ul necesita un fisier .env care contine configuratiile pentru MongoDB, JWT si email:

MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
RESET_EMAIL_USER=your_email@example.com
RESET_EMAIL_PASS=your_email_password


### Comenzi Backend

cd backend
npm install
npm start


### Comenzi Frontend

cd frontend
npm install
npm run dev


### Accesare Aplicatie

Aplicatia se acceseaza in browser la adresa: http://localhost:5173


## Tehnologii utilizate

### Backend
- Node.js
- Express
- MongoDB + Mongoose
- JWT (jsonwebtoken)
- bcryptjs
- Multer
- Nodemailer
- Crypto

### Frontend
- React
- React Router
- Fetch API
