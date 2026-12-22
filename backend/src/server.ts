import app from "./app.js";
import { env } from "./shared/config/environment.config.js";

app.listen(env.PORT, () => {
  console.log(`Server listening on port ${env.PORT}`);
});