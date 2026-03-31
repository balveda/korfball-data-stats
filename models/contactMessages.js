var mongoose = require("mongoose");

const contactMessagesSchema = new mongoose.Schema({
  name: String,
  email: String,
  subject: String,
  message: String,
  dateSent: Date,
  registrationRequest: Boolean,
});

module.exports = mongoose.model("contact-messages", contactMessagesSchema);
