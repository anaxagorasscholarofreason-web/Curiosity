module.exports = async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Use POST" });
    }

    try {
        const { mission } = req.body || {};

        if (!mission) {
            return res.status(400).json({
                error: "Mission is required"
            });
        }

        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": process.env.GEMINI_API_KEY
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: `Create a beginner-friendly roadmap for this curiosity project: ${mission}. Return only valid JSON with exactly two arrays: "tools" (4 to 8 practical materials or tools, each a short string) and "steps" (5 to 8 clear, beginner-friendly action steps, ordered from first to last). Keep each item concise. Do not include markdown fences or extra keys.`
                        }]
                    }],
                    generationConfig: {
                        responseMimeType: "application/json"
                    }
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return res.status(500).json({
                error: (data.error && data.error.message) || "Gemini error"
            });
        }

        const answer =
            data.candidates &&
            data.candidates[0] &&
            data.candidates[0].content &&
            data.candidates[0].content.parts &&
            data.candidates[0].content.parts[0] &&
            data.candidates[0].content.parts[0].text;

        if (!answer) {
            return res.status(500).json({
                error: "Gemini returned no answer"
            });
        }

        return res.status(200).json({ answer });

    } catch (error) {
        console.error("Mission API error:", error);

        return res.status(500).json({
            error: error.message || "Internal server error"
        });
    }
};