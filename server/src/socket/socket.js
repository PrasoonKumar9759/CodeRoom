
export const registerSocketHandlers=(io)=>{
    io.on("connection", (socket) => {
        console.log("New User Connected:", socket.id);

        socket.on("join-room", ({ roomId }) => {
            socket.join(roomId);

            console.log(`${socket.id} joined ${roomId}`);
        });

        socket.on("disconnect", () => {
            console.log("User Disconnected:", socket.id);
        });
    });
}