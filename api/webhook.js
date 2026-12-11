
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(200).send("Telegram AI Bot is running");
  }

  try {
    const update = req.body;
    const message = update?.message;
    const chatId = message?.chat?.id;
    const question = message?.text;

    if (!chatId || !question) {
      return res.status(200).send("OK");
    }

    if (question === "/start") {
      await sendMessage(
        chatId,
        "Sannu! Barka da zuwa AI Assistant. Ka rubuta tambayarka."
      );
      return res.status(200).send("OK");
    }

    const response = await fetch(
      "https://ai-gateway.vercel.sh/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.AI_GATEWAY_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            {
              role: "system",
              content: "You are a helpful assistant. Reply in the user's language."
            },
            { role: "user", content: question }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error("AI service error");
    }

    const answer =
      data.choices?.[0]?.message?.content ||
      "Yi haƙuri, ban samu amsa ba.";

    await sendMessage(chatId, answer);

    return res.status(200).send("OK");

  } catch (error) {
    console.error(error);
    return res.status(200).send("Error handled");
  }
}

async function sendMessage(chatId, text) {
  await fetch(
    `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: text.slice(0, 4000)
      })
    }
  );
}
