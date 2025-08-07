import serverlessHttp from "serverless-http";
import { createServer } from "../server/index.js";

const app = createServer();

export default serverlessHttp(app);
