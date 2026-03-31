const Users = require("../models/users");

const getUserInfo = async (authUser) => {
  if (!authUser) return null;

  const dbUsers = await Users.find({ accountId: authUser.sub });
  const adminUser = dbUsers.find((u) => u.role === "admin");
  const dbUser = adminUser ? adminUser : dbUsers[0];
  if (dbUser) {
    await Users.findOneAndUpdate(
      { _id: dbUser._id },
      { $set: { dateOfLastLogin: Date.now() } }
    );
    return dbUser;
  } else {
    const newUser = {
      accountId: authUser.sub,
      dateOfFirstLogin: Date.now(),
      dateOfLastLogin: Date.now(),
      email: authUser["https://korfballio.io/email"],
      username: authUser["https://korfballio.io/email"],
      scope: authUser.scope,
      role: "user",
    };
    const saveUser = new Users(newUser);
    const savedUser = await saveUser.save();
    return savedUser;
  }
};

const saveNewUsername = async ({ accountId, newUsername }) => {
  try {
    const saveResult = await Users.findOneAndUpdate(
      { accountId },
      {
        $set: {
          username: newUsername,
        },
      }
    );

    return saveResult;
  } catch (error) {
    console.info(error);
    return error;
  }
};

const checkUsernameUnique = async (username) => {
  const dbUser = await Users.findOne({ username });
  return { unique: !dbUser };
};

module.exports = { getUserInfo, checkUsernameUnique, saveNewUsername };
