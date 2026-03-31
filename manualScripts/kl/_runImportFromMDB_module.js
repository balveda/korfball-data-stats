const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
const { spawn } = require("child_process");

(async function example() {
  try {
    console.info("started");
    const scrapsProcess = spawn(
      "node",
      ["--experimental-modules", "./_importFromMDB_module.mjs"],
      {
        stdio: "inherit",
      }
    );

    scrapsProcess.on("exit", (code) => {
      process.exit(code);
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("done");
    // process.exit();
  }
})();
