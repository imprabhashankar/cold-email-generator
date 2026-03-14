//Main prompt
function buildEmailPrompt(data) {
   return `You are an expert at writing cold emails for job applications.

Write a cold email from ${data.name} to ${data.hiringManager} at ${data.companyName}.

Details:
- Role they're targeting: ${data.role}
- Key skills: ${data.skills}
- Why this company: ${data.whyCompany}
- Tone: ${data.tone}

Formatting rules:
- Start with "Dear ${data.hiringManager}," on its own line
- Follow with a blank line, then the email body in 2-3 short paragraphs
- End with a sign-off like "Best regards," followed by the sender's name on a new line
- Use proper line breaks between paragraphs

Return the output as JSON in this exact format:
{
 "subject": "A short, specific subject line",
 "body": "The full email body with proper line breaks using \\n"
}

Keep the email under 150 words. Be specific, human, and direct. No fluff.`;
}

//Variation prompt
function buildVariationPrompt(currentSubject, currentBody, variationType) {
   return `Take this cold email and modify it: ${variationType}.

Current email:
Subject: ${currentSubject}

${currentBody}

Formatting rules:
- Keep the "Dear [Name]," greeting on its own line
- Keep 2-3 short paragraphs with blank lines between them
- Keep the sign-off and sender name at the end

Return the output as JSON in this exact format:
{
 "subject": "A short, specific subject line",
 "body": "The full email body with proper line breaks using \\n"
}

Keep the email under 150 words. Be specific, human, and direct. No fluff.`;
}


