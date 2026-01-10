const socketIo = require('socket.io');

let io;

class SocketService {
    initialize(server) {
        io = socketIo(server, {
            cors: {
                origin: [
                    'http://localhost:5173',
                    'https://steamgaurd-frontend1.onrender.com'
                ],
                methods: ['GET', 'POST'],
                credentials: true
            }
        });

        io.on('connection', (socket) => {
            console.log(`User connected with ID: ${socket.id}`);

            socket.on('disconnect', () => {
                console.log('User disconnected');
            });

            socket.on('join_user_room', (userId) => {
                socket.join(userId);
                console.log(`User ${userId} joined their personal room.`);
            });
        });
    }

    getIO() {
        if (!io) {
            throw new Error('Socket.io has not been initialized!');
        }
        return io;
    }
}

module.exports = new SocketService();
