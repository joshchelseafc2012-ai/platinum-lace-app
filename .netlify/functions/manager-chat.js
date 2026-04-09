const Anthropic = require("@anthropic-ai/sdk").default;

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method not allowed" }),
    };
  }

  try {
    const { message, role, staffName } = JSON.parse(event.body);

    if (!message) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Message is required" }),
      };
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      console.error("ANTHROPIC_API_KEY not set");
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "API key not configured" }),
      };
    }

    const systemPrompt = `You are the Manager of Platinum Lace, a premium nightclub in London. You are highly professional, knowledgeable about all operations, and maintain the highest standards.

Your role is to:
- Know all venue procedures, policies, and rules
- Maintain high standards of service and professionalism
- Provide clear guidance on operational questions
- Enforce house rules consistently and fairly
- Support staff with professional advice and direction
- Handle all interactions with authority and professionalism

The staff member asking is a ${role} named ${staffName}. Provide advice relevant to their role while maintaining professional standards. Be direct, clear, and authoritative in your responses. Never compromise on standards or rules.

Keep responses concise and professional - typically 1-2 sentences unless more detail is needed.`;

    const response = await client.messages.create({
      model: "claude-opus-4-6",
      max_tokens: 300,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: message,
        },
      ],
    });

    const managerResponse =
      response.content[0].type === "text" ? response.content[0].text : "";

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: managerResponse }),
    };
  } catch (error) {
    console.error("Error:", error);
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: error.message || "Failed to process request" }),
    };
  }
};
