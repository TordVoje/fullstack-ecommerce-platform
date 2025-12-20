const bcrypt = require("bcrypt");
const { User } = require("./src/models");

(async () => {
  try {
    const newPassword = "Password123!";
    const hash = await bcrypt.hash(newPassword, 10);

    const updated = await User.update(
      { password: hash },
      { where: { email: "admin@noroff.no" } }
    );

    if (updated[0] === 0) {
      console.log("No user found with that email.");
    } else {
      console.log("Password reset! New password:", newPassword);
    }

    process.exit();
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
})();
