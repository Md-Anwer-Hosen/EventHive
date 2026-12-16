import app from "./app.js";
import { initDb } from "./config/db.js";
import config from "./config/env.js";
const start = async () => {
    try {
        await initDb();
        app.listen(config.port, () => {
            console.log(`Server running on port ${config.port}`);
        });
    }
    catch {
        process.exit(1);
    }
};
start();
