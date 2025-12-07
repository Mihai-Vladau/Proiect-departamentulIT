require('dotenv').config();
console.log('Email user:', process.env.RESET_EMAIL_USER);

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const User = require('./User');
const Grill = require('./Grill');

const app = express();

app.use(express.json());
app.use(cors());
app.use('/uploads', express.static('uploads'));

// --- CONFIG DB + JWT ---
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost/pimp-your-grill';
const JWT_SECRET = process.env.JWT_SECRET || 'SECRETUL_TAU_SUPER_SECRET';

mongoose
  .connect(MONGO_URI)
  .then(() => console.log('Conectat la MongoDB'))
  .catch((err) => console.error('Eroare conectare MongoDB:', err));

// --- MIDDLEWARE AUTENTIFICARE ---
const verifyToken = (req, res, next) => {
  const tokenHeader = req.headers['authorization'];
  if (!tokenHeader) return res.status(403).json({ message: 'Nu esti autentificat!' });

  const token = tokenHeader.split(' ')[1];
  if (!token) return res.status(403).json({ message: 'Token invalid!' });

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: 'Sesiunea a expirat!' });
    req.userId = decoded.userId;
    next();
  });
};

// --- MULTER UPLOAD IMAGINI ---
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });

// --- NODEMAILER pentru GMAIL ---
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.RESET_EMAIL_USER,
    pass: process.env.RESET_EMAIL_PASS,
  },
});


// REGISTER
app.post('/api/register', async (req, res) => {
  try {
    const { fullName, phone, email, password } = req.body;

    if (!fullName || !phone || !email || !password) {
      return res.status(400).json({ message: 'Toate campurile sunt obligatorii!' });
    }

    const phoneRegex = /^07\d{8}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({ message: 'Numar de telefon invalid! (Ex: 07xxxxxxxx)' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Email invalid!' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Acest email este deja folosit!' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      fullName,
      phone,
      email,
      password: hashedPassword,
    });

    await newUser.save();

    res.status(201).json({ message: 'Utilizator inregistrat cu succes!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Eroare la server.' });
  }
});

// LOGIN
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Te rog introdu email si parola!' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Email sau parola incorecta!' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Email sau parola incorecta!' });
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.status(200).json({
      message: 'Login reusit!',
      token: token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Eroare la server.' });
  }
});

// FORGOT PASSWORD - CORECTAT PENTRU GMAIL
app.post('/api/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email este obligatoriu.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(200).json({
        message: 'Daca adresa exista, vei primi un email cu instructiuni.',
      });
    }

    // Generam token unic
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetLink = `http://localhost:5173/reset-password?token=${resetToken}`;

    // Salvam token-ul in baza de date (trebuie adaugat in User model)
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 ora
    await user.save();

    // Trimitem email prin Gmail
    const mailOptions = {
      from: `"Pimp Your Grill" <${process.env.RESET_EMAIL_USER}>`,
      to: user.email,
      subject: 'Resetare parola - Pimp Your Grill',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Salut, ${user.fullName}!</h2>
          <p>Ai cerut resetarea parolei pentru contul tau Pimp Your Grill.</p>
          <p>Click pe link-ul de mai jos pentru a-ti reseta parola:</p>
          <p style="margin: 20px 0;">
            <a href="${resetLink}" 
               style="background-color: #ff6b35; color: white; padding: 12px 24px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;">
              Reseteaza Parola
            </a>
          </p>
          <p>Sau copiaza acest link in browser:</p>
          <p style="color: #666; word-break: break-all;">${resetLink}</p>
          <p style="color: #999; font-size: 12px; margin-top: 30px;">
            Link-ul este valabil timp de 1 ora.<br>
            Daca nu ai cerut resetarea parolei, ignora acest email.
          </p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    
    console.log('Email trimis cu succes catre:', user.email);

    res.status(200).json({
      message: 'Daca adresa exista, vei primi un email cu instructiuni.',
    });
  } catch (error) {
    console.error(' Eroare forgot-password:', error);
    res.status(500).json({ message: 'Eroare la trimiterea emailului.' });
  }
});

app.post('/api/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ message: 'Token si parola sunt obligatorii.' });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: 'Parola trebuie sa aiba minim 6 caractere.' });
    }

    // Cautam userul cu token valid si care nu a expirat
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }, // > acum
    });

    if (!user) {
      return res
        .status(400)
        .json({ message: 'Link-ul de resetare este invalid sau a expirat.' });
    }

    // Hash-uim noua parola
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.status(200).json({ message: 'Parola a fost schimbata cu succes. Te poti loga din nou.' });
  } catch (error) {
    console.error('Eroare reset-password:', error);
    res.status(500).json({ message: 'Eroare la schimbarea parolei.' });
  }
});

// PROFIL USER + GRILL-URILE LUI
app.get('/api/user/profile', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    const grills = await Grill.find({ owner: req.userId });
    res.status(200).json({ user, grills });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Eroare la preluarea datelor.' });
  }
});

//RUTE GRILLS

app.post('/api/grills', verifyToken, upload.single('image'), async (req, res) => {
  try {
    const { title, description } = req.body;
    const imageFile = req.file;

    if (!imageFile) {
      return res.status(400).json({ message: 'Imaginea este obligatorie!' });
    }

    const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${imageFile.filename}`;

    const newGrill = new Grill({
      owner: req.userId,
      title: title || 'My Awesome Grill',
      image: imageUrl,
      description: description || '',
    });

    const savedGrill = await newGrill.save();
    res.status(201).json(savedGrill);
  } catch (error) {
    console.error('Eroare upload:', error);
    res.status(500).json({ message: 'Eroare la salvarea gratarului.' });
  }
});

app.get('/api/grills', async (req, res) => {
  try {
    const grills = await Grill.find()
      .populate('owner', 'fullName')
      .sort({ createdAt: -1 });

    res.status(200).json(grills);
  } catch (error) {
    console.error('Eroare la preluarea gratarilor:', error);
    res.status(500).json({ message: 'Eroare la server.' });
  }
});

app.get('/api/grills/best', async (req, res) => {
  try {
    const bestGrills = await Grill.find()
      .populate('owner', 'fullName')
      .sort({ mici: -1 })
      .limit(50);

    res.status(200).json(bestGrills);
  } catch (error) {
    console.error('Eroare la preluarea gratarilor:', error);
    res.status(500).json({ message: 'Eroare la server.' });
  }
});

app.put('/api/grills/:id', verifyToken, async (req, res) => {
  try {
    const { title, description } = req.body;
    const grillId = req.params.id;

    const updatedGrill = await Grill.findOneAndUpdate(
      { _id: grillId, owner: req.userId },
      { title, description },
      { new: true }
    );

    if (!updatedGrill) {
      return res.status(404).json({ message: 'Nu poti edita acest gratar.' });
    }

    res.status(200).json(updatedGrill);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Eroare la editare.' });
  }
});

app.delete('/api/grills/:id', verifyToken, async (req, res) => {
  try {
    const grillId = req.params.id;

    const grill = await Grill.findOne({ _id: grillId, owner: req.userId });
    if (!grill) {
      return res
        .status(404)
        .json({ message: 'Gratarul nu a fost gasit sau nu iti apartine!' });
    }

    await Grill.findByIdAndDelete(grillId);
    res.status(200).json({ message: 'Gratar sters cu succes!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Eroare la stergere.' });
  }
});

app.put('/api/grills/:id/mici', verifyToken, async (req, res) => {
  try {
    const grillId = req.params.id;
    const userId = req.userId;

    const grill = await Grill.findById(grillId);
    if (!grill) return res.status(404).json({ message: 'Gratar negasit.' });

    if (grill.owner.toString() === userId) {
      return res
        .status(400)
        .json({ message: 'Nu poti sa iti dai singur Mici! Fii modest.' });
    }

    const giverIndex = grill.miciGivers.findIndex(
      (g) => g.toString() === userId.toString()
    );

    if (giverIndex === -1) {
      grill.miciGivers.push(userId);
      grill.mici += 1;
    } else {
      grill.miciGivers.splice(giverIndex, 1);
      grill.mici -= 1;
    }

    const updatedGrill = await grill.save();
    res.status(200).json(updatedGrill);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Eroare la server.' });
  }
});

//pornim serverul pe portul 5000

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Serverul ruleaza pe portul ${PORT}`);
});
