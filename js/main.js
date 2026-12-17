// App bootstrap: config → storage → repositories → router.
import { config } from "./config.js";
import { createStorage } from "./storage/index.js";
import { createRepo } from "./data/repo.js";
import { createRouter } from "./router.js";
import * as home from "./views/home.js";
import * as library from "./views/library.js";
import * as instruction from "./views/instruction.js";
import * as practice from "./views/practice.js";
import * as importView from "./views/import.js";
import * as prompt from "./views/prompt.js";
import * as data from "./views/data.js";

const storage = await createStorage(config);
const repo = createRepo(storage);

const router = createRouter({
  main: document.querySelector("main"),
  ctx: { repo, config },
  routes: [
    ["home", home.render],
    ["import", importView.render],
    ["prompt", prompt.render],
    ["data", data.render],
    ["library-", library.render],
    ["instruction-", instruction.render],
    ["practice-", practice.render],
  ],
});

router.start();
