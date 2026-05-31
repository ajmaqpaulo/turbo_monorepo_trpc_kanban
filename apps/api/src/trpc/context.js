"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createContext = createContext;
const client_1 = require("../db/client");
function createContext(opts) {
    const req = opts.req;
    const headerUser = req.headers['x-user-id'];
    return {
        db: (0, client_1.getDb)(),
        requestId: req.requestId ?? 'unknown',
        currentUserId: typeof headerUser === 'string' && headerUser.length > 0 ? headerUser : null,
    };
}
