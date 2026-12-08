const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(express.json());

const ADMIN_CODE = '8867';
const ADMIN_PHONE = '+88800000000'; // Ваш "магический" номер

// В реальном проекте используйте базу данных
const users = new Map(); 

app.post('/login', (req, res) => {
    const { phone, code } = req.body;

    // --- Проверка для АДМИНА ---
    if (phone === ADMIN_PHONE) {
        if (code === ADMIN_CODE) {
            users.set(phone, { stars: 100000, premium: true });
            return res.json({ success: true, message: 'Добро пожаловать, Админ!', stars: 100000, premium: true });
        } else {
            return res.json({ success: false, message: 'Неверный админ-код' });
        }
    }

    // --- Проверка для ОБЫЧНЫХ пользователей ---
    // (В реальности здесь должна быть проверка кода из SMS)
    // Для теста: любой код из 5 цифр считается верным
    if (code.length === 5 && /^\d+$/.test(code)) {
        if (!users.has(phone)) {
            users.set(phone, { stars: 0, premium: false });
        }
        return res.json({ success: true, message: 'Вход выполнен', stars: 0, premium: false });
    } else {
        return res.json({ success: false, message: 'Неверный код (нужно 5 цифр)' });
    }
});

io.on('connection', (socket) => {
    socket.on('send_message', (data) => {
        io.emit('receive_message', data);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Сервер запущен на порту ' + PORT));