const homeController = require("../controllers/home");

module.exports = async (req, res) => {
  const data = await homeController.getHomePageData();
  res.json(data);
};
