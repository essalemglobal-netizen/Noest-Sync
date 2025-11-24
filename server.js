
const express = require("express");
const axios = require("axios");
const app = express();

app.use(express.json());

const NOEST_TOKEN = process.env.NOEST_TOKEN;
const NOEST_GUID = process.env.NOEST_GUID;

app.post("/webhook", async (req, res) => {
  console.log("Webhook received:", req.body);
  const order = req.body;

  try {
    const response = await axios.post(
      "https://app.noest-dz.com/api/Orders/CreateOrder",
      {
        FullName: order.shipping_address?.name || "",
        Phone: order.shipping_address?.phone || "",
        Wilaya: order.shipping_address?.province || "",
        Commune: order.shipping_address?.city || "",
        Address: order.shipping_address?.address1 || "",
        ProductsNames: order.line_items?.map(i => i.title).join(", "),
        Price: order.total_price || "",
        GUID: NOEST_GUID
      },
      {
        headers: {
          Authorization: `Bearer ${NOEST_TOKEN}`,
          "Content-Type": "application/json"
        }
      }
    );

    console.log("Noest response:", response.data);
    res.status(200).send("ok");
  } catch (err) {
    console.error("Error sending to Noest:", err.response?.data || err);
    res.status(500).send("error");
  }
});

app.get("/", (req, res) => {
  res.send("Noest Sync Running");
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log("Server running on " + port));
