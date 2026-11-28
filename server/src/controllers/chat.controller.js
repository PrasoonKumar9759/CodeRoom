import { getRoomMessagesService } from "../services/chat.service.js";

export const getRoomMessages = async (req, res) => {
    const messages = await getRoomMessagesService(req.params.roomId, req.user);
    res.status(200).json({ success: true, messages });
};
