const express = require('express');
const bcrypt = require('bcryptjs');
const cookieParser = require('cookie-parser');
const crypto = require('crypto');

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

// Temporary account storage (replace with Firebase before release)
const users = [];
const sessions = {};

// Home / Login & Signup Page
app.get('/', (req, res) => {
  const user = sessions[req.cookies.ROBLOSECURITY];
  if (user) {
    return res.send(`
      <h1>Welcome to 016BLOX, ${user.username}!</h1>
      <p>User ID: ${user.id}</p>
      <a href="/logout">Log Out</a>
    `);
  }

  res.send(`
    <h1>016BLOX - 2016 Revival</h1>
    <h2>Sign Up</h2>
    <form method="POST" action="/register">
      <input name="username" placeholder="Username" required /><br><br>
      <input name="password" type="password" placeholder="Password" required /><br><br>
      <button type="submit">Create Account</button>
    </form>
    <hr>
    <h2>Log In</h2>
    <form method="POST" action="/login">
      <input name="username" placeholder="Username" required /><br><br>
      <input name="password" type="password" placeholder="Password" required /><br><br>
      <button type="submit">Log In</button>
    </form>
  `);
});

// Register Route
app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
    return res.send('Username already taken. <a href="/">Go back</a>');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const newUser = {
    id: users.length + 1,
    username,
    passwordHash
  };
  users.push(newUser);

  const token = crypto.randomBytes(24).toString('hex');
  sessions[token] = newUser;
  res.cookie('ROBLOSECURITY', token, { httpOnly: true });
  res.redirect('/');
});

// Login Route
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.send('Invalid username or password. <a href="/">Go back</a>');
  }

  const token = crypto.randomBytes(24).toString('hex');
  sessions[token] = user;
  res.cookie('ROBLOSECURITY', token, { httpOnly: true });
  res.redirect('/');
});

// Logout Route
app.get('/logout', (req, res) => {
  delete sessions[req.cookies.ROBLOSECURITY];
  res.clearCookie('ROBLOSECURITY');
  res.redirect('/');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`016BLOX running on port ${PORT}`));
